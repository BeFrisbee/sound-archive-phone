package com.bear.soundarchive;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Plays the queue in the background: keeps going with the screen off, shows the notification and lock-screen
 * controls, answers headset buttons, pauses when headphones are pulled out or another app takes the sound.
 * A song on the phone plays from its file; any other song streams from the PC, unless it was fetched ahead of its turn.
 * Near the end of a song a second player opens the next one, so they join without a gap or, if wanted, overlap (crossfade).
 */
public class Player extends Service implements MediaPlayer.OnPreparedListener, MediaPlayer.OnCompletionListener,
		MediaPlayer.OnErrorListener, AudioManager.OnAudioFocusChangeListener {

	interface Listener { void onState(String json); }
	static Listener listener;
	static Player self;
	static String pendingQueue; static int pendingIndex; static long pendingPos; static boolean pendingPlay;

	static final String CH = "play";
	static final int NOTE = 1;

	final Handler h = new Handler(Looper.getMainLooper());
	MediaPlayer mp; MediaSession session; AudioManager am; AudioFocusRequest focus; WifiManager.WifiLock wifi;
	// what was started (an album, a folder, a playlist …) and the order it plays in
	JSONArray items = new JSONArray();
	List<Integer> order = new ArrayList<>();
	int pos = -1;   // place in order
	/* The queue: only the songs put there by hand (다음에 재생 · 큐에 넣기). Those not heard yet ("qp" missing) come before anything else;
	   when none is left, what was started goes on where it was. Heard ones stay in the list until they are taken out. */
	List<JSONObject> line = new java.util.concurrent.CopyOnWriteArrayList<>(); JSONObject now;   // now: the song that plays, when it comes from the queue
	boolean shuffle; String repeat = "all";
	boolean prepared, playing, buffering, wantPlay, foreground, noisyOn;
	int seekTo; String error = ""; int queueVer = 1, errors;
	double listened; int lastMs = -1; boolean counted; String countedKey;
	Bitmap art; String artFor;
	MediaPlayer nxt, old; JSONObject nxtItem, nxtBad; boolean nxtReady, linked;   // the song to come, and the one fading out
	int fadeMs; float duck = 1f; boolean fromAhead; Ahead ahead;

	// ---- commands from the screen (any thread) ----
	static void send(Context c, String action, String arg) {
		Intent i = new Intent(c, Player.class).setAction(action);
		// a long list of songs would not fit into what Android passes along, so only a number goes with the command
		if (arg != null) { String n = String.valueOf(argN.incrementAndGet()); args.put(n, arg); i.putExtra("arg", n); }
		c.startService(i);
	}
	private static final java.util.concurrent.atomic.AtomicInteger argN = new java.util.concurrent.atomic.AtomicInteger();
	private static final Map<String, String> args = new java.util.concurrent.ConcurrentHashMap<>();
	static void play(Context c, String queueJson, int index, long posMs) {
		pendingQueue = queueJson; pendingIndex = index; pendingPos = posMs; pendingPlay = true;
		send(c, "queue", null);
	}

	@Override public IBinder onBind(Intent i) { return null; }

	@android.annotation.SuppressLint("UnspecifiedImmutableFlag")   // the button's press is filled in by Android, so it stays open; named only from Android 12 on
	@Override public void onCreate() {
		super.onCreate();
		self = this;
		am = (AudioManager) getSystemService(AUDIO_SERVICE);
		NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
		NotificationChannel ch = new NotificationChannel(CH, "재생", NotificationManager.IMPORTANCE_LOW);
		ch.setShowBadge(false); nm.createNotificationChannel(ch);
		session = new MediaSession(this, "SoundArchive");
		session.setCallback(new MediaSession.Callback() {
			@Override public void onPlay() { resume(); }
			@Override public void onPause() { pause(); }
			@Override public void onSkipToNext() { next(true); }
			@Override public void onSkipToPrevious() { prev(); }
			@Override public void onSeekTo(long p) { seek((int) p); }
			@Override public void onStop() { pauseNow(); }
			@Override public void onCustomAction(String a, android.os.Bundle x) {
				if ("shuffle".equals(a)) setShuffle(!shuffle);
				else if ("repeat".equals(a)) setRepeat("all".equals(repeat) ? "one" : "one".equals(repeat) ? "off" : "all");
			}
		});
		Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
		session.setSessionActivity(PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE));
		// the play button of the earphones, pressed after this service has ended, comes in through ButtonReceiver
		try {
			android.content.ComponentName rx = new android.content.ComponentName(this, ButtonReceiver.class);
			if (Build.VERSION.SDK_INT >= 31) session.setMediaButtonBroadcastReceiver(rx);
			else session.setMediaButtonReceiver(PendingIntent.getBroadcast(this, 0, new Intent(Intent.ACTION_MEDIA_BUTTON).setComponent(rx), 0));
		} catch (Exception ignored) {}
		session.setActive(true);
		WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
		if (wm != null) { wifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "sa:stream"); wifi.setReferenceCounted(false); }
		ahead = new Ahead(new File(getCacheDir(), "ahead"), new Ahead.Host() {
			@Override public boolean busy() { return buffering; }
			@Override public void ready(String k) { h.post(Player.this::lookAhead); }
		});
		restore();
	}

	@Override public int onStartCommand(Intent i, int flags, int startId) {
		String a = i == null ? null : i.getAction();
		String arg = i == null ? null : i.getStringExtra("arg"); if (arg != null && args.containsKey(arg)) arg = args.remove(arg);
		if (a == null) return START_NOT_STICKY;
		switch (a) {
			case "queue": takeQueue(); break;
			case "toggle": if (playing || (buffering && wantPlay)) pause(); else resume(); break;   // also stops a song that is still loading
			case "play": resume(); break;
			case "pause": pause(); break;
			case "next": next(true); break;
			case "prev": prev(); break;
			case "seek": try { seek(Integer.parseInt(arg)); } catch (Exception ignored) {} break;
			case "jump": try { jump(Integer.parseInt(arg)); } catch (Exception ignored) {} break;
			case "shuffle": setShuffle("1".equals(arg)); break;
			case "repeat": setRepeat(arg == null ? "all" : arg); break;
			case "addNext": add(arg, true); break;
			case "addEnd": add(arg, false); break;
			case "remove": try { remove(Integer.parseInt(arg)); } catch (Exception ignored) {} break;
			case "clear": clearLine(); break;
			case "move": try { String[] p = arg.split(","); move(Integer.parseInt(p[0]), Integer.parseInt(p[1])); } catch (Exception ignored) {} break;
			case "try": tryOut(arg); break;
			case "tryEnd": tryEnd(); break;
			case "box": boxPlay(arg); break;
			case "boxEnd": boxEnd(); break;
			case "close": stopAll(); break;
			case "state": state(); break;
			case "wake": wake(arg); break;
			case "options": lookAhead(); break;   // the settings for the change between songs
		}
		return START_NOT_STICKY;
	}

	/** Started by the earphones' button or the widget: Android wants the notification up at once, whatever happens next. */
	void wake(String what) {
		h.removeCallbacks(rest); foreground = false; goForeground();   // asked for anew each time, even when it is up already
		if (cur() == null) { stopForeground(STOP_FOREGROUND_REMOVE); foreground = false; stopSelf(); return; }
		if ("next".equals(what)) next(true);
		else if ("prev".equals(what)) { if (mp == null && lastPos() > 4000) load(0, true); else prev(); }
		else if ("toggle".equals(what) && (playing || buffering && wantPlay)) pause();   // the widget
		else if (!playing) resume();
		if (!playing && !wantPlay) restLater(REST);
	}

	/* A paused player stays a foreground service for a while. Otherwise Android ends it about a minute after the app leaves the
	   screen, and neither the earphones' button nor the end of a phone call could start the music again. */
	static final long REST = 10 * 60 * 1000L, REST_CALL = 60 * 60 * 1000L;
	final Runnable rest = new Runnable() { @Override public void run() { if (foreground && !playing && !wantPlay) { stopForeground(STOP_FOREGROUND_DETACH); foreground = false; } } };
	void restLater(long ms) { h.removeCallbacks(rest); if (foreground) h.postDelayed(rest, ms); }

	// ---- what plays ----
	JSONObject cur() { return trial != null ? trial : now != null ? now : own(); }
	JSONObject own() { return pos >= 0 && pos < order.size() ? items.optJSONObject(order.get(pos)) : null; }
	String curKey() { JSONObject c = cur(); return c == null ? null : c.optString("k"); }

	/* A match of 디깅: one song by itself. What was playing stays as it is, with its place, and comes back when the match is over. */
	JSONObject trial, rival;   // rival: the other song of the match, fetched ahead
	String place() { return box ? "ptb" : trial != null ? "ptt" : "pt"; }

	/* 서랍: its songs play in place of everything else, and nothing of them is kept or counted, nor named outside the app.
	   What was playing is put aside whole and comes back, standing still, when 서랍 is left. */
	boolean box; JSONArray wasItems; List<Integer> wasOrder; List<JSONObject> wasLine; JSONObject wasNow; int wasPos; boolean wasShuffle; String wasRepeat;
	void boxPlay(String json) {
		try {
			JSONObject o = new JSONObject(json); JSONArray l = o.getJSONArray("items"); if (l.length() == 0) return;
			if (trial != null) { pauseNow(); trial = rival = null; }
			if (!box) {
				pauseNow(); save(); release(); wasItems = items; wasOrder = order; wasLine = line; wasNow = now; wasPos = pos; wasShuffle = shuffle; wasRepeat = repeat;
				box = true; line = new java.util.concurrent.CopyOnWriteArrayList<>(); now = null; shuffle = false;
			}
			items = l; order = new ArrayList<>(); for (int k = 0; k < l.length(); k++) order.add(k);
			pos = Math.max(0, Math.min(l.length() - 1, o.optInt("index"))); repeat = o.optString("repeat", "off");
			queueVer++; errors = 0; load(o.optInt("at"), true);
		} catch (Exception ignored) {}
	}
	/** Back to what was there before, without starting it. */
	boolean unbox() {
		if (!box) return false; pauseNow(); release(); art = null; artFor = null;
		items = wasItems; order = wasOrder; line = wasLine; now = wasNow; pos = wasPos; shuffle = wasShuffle; repeat = wasRepeat; wasItems = null; wasOrder = null; wasLine = null; wasNow = null;
		box = false; queueVer++; keptVer = queueVer; show(); return true;
	}
	void boxEnd() {
		if (!unbox()) return; load(lastPos(), false);
		if (cur() == null) { h.removeCallbacks(rest); if (foreground) { stopForeground(STOP_FOREGROUND_REMOVE); foreground = false; } ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(NOTE); }
	}
	/** What the lock screen, the notification, the widget and a car may show of the song. */
	JSONObject open(JSONObject c) { if (c == null || !box) return c; try { return new JSONObject().put("k", "").put("t", "재생 중").put("ar", "").put("al", "").put("ak", "").put("cv", "").put("d", c.optInt("d")); } catch (Exception e) { return null; } }
	void tryOut(String json) {
		try {
			JSONObject o = new JSONObject(json), it = o.optJSONObject("item"); if (it == null) return;
			unbox(); if (trial == null) savePlace();
			trial = it; rival = o.optJSONObject("other"); errors = 0; load(Math.max(0, o.optInt("at")), true);
		} catch (Exception ignored) {}
	}
	void tryEnd() {
		if (trial == null) return;
		pauseNow(); trial = rival = null; load(lastPos(), false);
		if (cur() == null) { h.removeCallbacks(rest); if (foreground) { stopForeground(STOP_FOREGROUND_REMOVE); foreground = false; } ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(NOTE); }
	}

	void takeQueue() {
		if (pendingQueue == null) return;
		unbox();
		try { items = new JSONArray(pendingQueue); } catch (Exception e) { items = new JSONArray(); }
		pendingQueue = null; now = null; trial = rival = null;
		order = new ArrayList<>(); for (int k = 0; k < items.length(); k++) order.add(k);
		int start = Math.max(0, Math.min(items.length() - 1, pendingIndex));
		if (shuffle) shuffleFrom(start); else pos = start;
		queueVer++; errors = 0; save();
		load((int) pendingPos, pendingPlay);
	}

	void shuffleFrom(int itemIndex) {
		List<Integer> rest = new ArrayList<>(); for (int k = 0; k < items.length(); k++) if (k != itemIndex) rest.add(k);
		Collections.shuffle(rest);
		order = new ArrayList<>(); if (itemIndex >= 0 && itemIndex < items.length()) order.add(itemIndex); order.addAll(rest);
		pos = order.isEmpty() ? -1 : 0;
	}

	void setRepeat(String r) { repeat = r; save(); state(); lookAhead(); }
	void setShuffle(boolean on) {
		if (on == shuffle) { state(); return; }
		shuffle = on;
		int curItem = pos >= 0 && pos < order.size() ? order.get(pos) : 0;
		if (on) shuffleFrom(curItem);
		else { order = new ArrayList<>(); for (int k = 0; k < items.length(); k++) order.add(k); pos = items.length() == 0 ? -1 : curItem; }
		queueVer++; save(); state(); lookAhead();
	}

	// ---- the queue ----
	static void heard(JSONObject o, boolean yes) { try { if (yes) o.put("qp", 1); else o.remove("qp"); } catch (Exception ignored) {} }
	static boolean heard(JSONObject o) { return o.has("qp"); }
	JSONObject waiting() { for (JSONObject o : line) if (!heard(o) && o != now) return o; return null; }
	void changed() { queueVer++; save(); state(); lookAhead(); }

	void add(String json, boolean next) {
		try {
			JSONArray add = new JSONArray(json); if (add.length() == 0) return;
			if (box) boxEnd();
			int at = line.size(), w = line.indexOf(waiting());
			if (next) at = line.indexOf(now) >= 0 ? line.indexOf(now) + 1 : w >= 0 ? w : at;   // in front of those that wait
			boolean many = add.length() > 1; String k = now == null ? curKey() : null;
			List<JSONObject> more = new ArrayList<>();
			for (int n = 0; n < add.length(); n++) {
				JSONObject o = new JSONObject(add.getJSONObject(n).toString()); heard(o, many && k != null && k.equals(o.optString("k")));   // a whole album put in while one of its songs plays: that one is not played twice
				more.add(o);
			}
			line.addAll(at, more);
			if (cur() == null) { now = waiting(); if (now != null) heard(now, true); queueVer++; save(); load(0, false); return; }
			changed();
		} catch (Exception ignored) {}
	}
	void remove(int p) { if (p < 0 || p >= line.size()) return; line.remove(p); changed(); }
	/** The song that is on goes on playing. */
	void clearLine() { if (line.isEmpty()) return; line.clear(); changed(); }
	void move(int from, int to) { if (from < 0 || from >= line.size() || to < 0 || to >= line.size() || from == to) return; line.add(to, line.remove(from)); changed(); }
	/** A song of the queue was tapped: from there on, one after the other. */
	void jump(int p) {
		if (p < 0 || p >= line.size()) return;
		for (int n = 0; n < line.size(); n++) heard(line.get(n), n <= p);
		errors = 0; play(line.get(p));
	}
	void play(JSONObject o) { trial = rival = null; now = o; heard(o, true); queueVer++; save(); load(0, true); }

	// ---- playing ----
	void load(int startMs, boolean play) {
		try { if (playing && !dimming && mp != null && prepared && old == null && soft() && mp.isPlaying()) letGo(); } catch (Exception ignored) {}
		release();
		JSONObject c = cur();
		error = ""; counted = false; listened = 0; lastMs = -1; paceFrom = 0; loadedTo = 0; seekTo = Math.max(0, startMs); if (box && seekTo == 0 && c != null) seekTo = kept(c.optString("k"));
		prefs().edit().putInt(place(), seekTo).apply();   // the place belongs to this song, not to the one before
		if (c == null) { hold(); state(); return; }
		String k = c.optString("k"); if (!trying) { tries = 0; heard = false; } trying = false;
		try {
			mp = open(k);
			prepared = false; buffering = true; wantPlay = play;
			mp.prepareAsync();
			h.postDelayed(slow, 25000);
		} catch (Exception e) { error = e.getMessage() == null ? "재생하지 못했어요" : e.getMessage(); buffering = false; wantPlay = false; release(); }
		hold(); meta(); save(); state();
		if (wantPlay) goForeground(); else { note(); restLater(REST); }   // from the first moment, so locking the screen while it loads does not end it
	}

	/** A player for this song, not prepared yet. */
	MediaPlayer open(String k) throws Exception {
		MediaPlayer p = new MediaPlayer();
		try {
			p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
			p.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
			p.setOnPreparedListener(this); p.setOnCompletionListener(this); p.setOnErrorListener(this);
			p.setOnBufferingUpdateListener((m, percent) -> { if (m == mp) loadedTo = percent; });
			p.setOnInfoListener((m, what, extra) -> {
				if (m != mp) return false;
				if (what == MediaPlayer.MEDIA_INFO_BUFFERING_START) { buffering = true; state(); }
				else if (what == MediaPlayer.MEDIA_INFO_BUFFERING_END) { buffering = false; state(); }
				return false;
			});
			File f = App.music(k), a = f.isFile() ? null : ahead.file(k);
			if (f.isFile()) p.setDataSource(f.getPath());
			else if (a != null) p.setDataSource(a.getPath());
			else {
				if (!App.configured(this)) throw new Exception("폰에 없는 곡이고, PC 연결이 설정되지 않았어요");
				Net n = App.net(this);
				Map<String, String> head = new HashMap<>(); head.put("X-Code", n.code);
				p.setDataSource(this, Uri.parse(n.base() + "/file?p=" + URLEncoder.encode(k, "UTF-8")), head);
			}
			boolean far = !f.isFile() && a == null;
			if (mp == null) { fromAhead = a != null; streams = far; } else { nxtAhead = a != null; nxtStreams = far; }
			return p;
		} catch (Exception e) { p.release(); throw e; }
	}
	volatile int loadedTo;   // percent of the streamed song that has come in
	boolean nxtAhead, streams, nxtStreams, held;
	/** Wi-Fi is kept fully awake only while a song is really coming in over it, not through a pause. */
	void hold() {
		boolean want = (playing || wantPlay) && (mp != null && streams || nxt != null && nxtStreams);
		if (wifi == null || want == held) return; held = want;
		try { if (want) wifi.acquire(); else wifi.release(); } catch (Exception ignored) {}
	}

	// the connection was lost in the middle of a song (out of the house: from Wi-Fi to mobile data): tries again by itself from the same place
	int tries; boolean heard, trying;
	static final int[] AGAIN = {2000, 5000, 10000};
	final Runnable again = new Runnable() { @Override public void run() { if (mp == null && wantPlay) { trying = true; load(lastPos(), true); } } };

	static final int SLOW = -99;
	/** The PC never answered: say so instead of waiting for ever. */
	final Runnable slow = new Runnable() { @Override public void run() { if (mp != null && !prepared) onError(mp, SLOW, 0); } };

	@Override public void onPrepared(MediaPlayer m) {
		if (m == nxt) { nxtReady = true; lookAhead(); return; }
		if (m != mp) return;
		h.removeCallbacks(slow);
		prepared = true; buffering = false; if (wantPlay) heard = true;
		if (seekTo > 0) { try { mp.seekTo(seekTo); } catch (Exception ignored) {} seekTo = 0; }
		meta();
		if (wantPlay) resume(); else { state(); note(); }
	}

	@Override public void onCompletion(MediaPlayer m) {
		if (m == old) { endFade(); return; }
		if (m != mp) return;
		tick();
		if (nxt != null && nxtReady && playing && nxtItem == nextItem()) { takeNext(0); return; }
		if (trial != null) { load(0, false); return; }   // heard to its end: it waits at its start
		keepAt(0);
		if ("one".equals(repeat)) { errors = 0; load(0, true); return; }
		if (stops()) { load(0, false); note(); restLater(REST); return; }   // it waits at its start
		next(false);
	}

	@Override public boolean onError(MediaPlayer m, int what, int extra) {
		if (m == old) { endFade(); return true; }
		if (m == nxt) { nxtBad = nxtItem; dropNext(); return true; }   // it gets its usual chance, and its message, when its turn comes
		if (m != mp) return true;
		if (fromAhead) { int p = prepared ? Math.max(0, lastMs) : seekTo; boolean go = playing || wantPlay; ahead.drop(curKey()); load(p, go); return true; }   // straight from the PC instead
		boolean local = App.music(curKey() == null ? "" : curKey()).isFile();
		int at = prepared ? Math.max(0, lastMs) : seekTo;   // pressing play again goes on from here
		int most = heard ? AGAIN.length : what == SLOW ? 0 : 1;
		if (!local && App.configured(this) && (playing || wantPlay) && tries < most) {
			int wait = AGAIN[tries]; tries += what == SLOW ? 2 : 1;
			release(); seekTo = at; prefs().edit().putInt(place(), at).apply();
			buffering = true; wantPlay = true; goForeground(); state(); h.postDelayed(again, wait); return true;
		}
		error = local ? "이 파일을 재생하지 못했어요" : "PC에서 곡을 받아 오지 못했어요. PC가 켜져 있는지 확인해 주세요.";
		boolean wanted = playing || wantPlay;
		playing = false; buffering = false; wantPlay = false; release(); seekTo = at;
		prefs().edit().putInt(place(), at).apply();
		state(); note();
		// a broken file on the phone is skipped, but not endlessly; when the PC is away every song would fail, so it waits here
		if (local && wanted && ++errors < 3 && trial == null && (order.size() > 1 || waiting() != null || now != null && own() != null)) h.postDelayed(skip, 1200);
		else restLater(REST);
		return true;
	}

	final Runnable skip = new Runnable() { @Override public void run() { if (mp == null) next(true); } };

	void resume() {
		h.removeCallbacks(rest);
		if (mp == null) { h.removeCallbacks(again); tries = 0; if (cur() != null) { load(lastPos(), true); } return; }
		if (!prepared) { wantPlay = true; state(); return; }
		if (!askFocus()) { wantPlay = false; hold(); state(); return; }   // during a call, for example
		if (dimming) { dimming = false; brighten(); }   // pressed again while it was still growing quiet
		else if (soft() && mp.getCurrentPosition() > 500) { gain = 0; brighten(); }   // the start of a song is heard as it is
		else { h.removeCallbacks(ramp); gain = 1; }
		loud(duck); mp.start(); playing = true; wantPlay = false; errors = 0; hold();
		noisy(true); goForeground(); h.removeCallbacks(ticker); h.post(ticker);
		state(); note(); meta();
	}

	/* The sound comes and goes softly when the person starts or stops it. */
	static final int SOFT = 400, SKIP = 200;
	float gain = 1; boolean dimming; long rampAt; float rampFrom; MediaPlayer tail; long tailAt; float tailVol;
	boolean soft() { return prefs().getBoolean("soft", true); }
	void brighten() { rampAt = android.os.SystemClock.elapsedRealtime(); rampFrom = gain; h.removeCallbacks(ramp); h.post(ramp); }
	final Runnable ramp = new Runnable() { @Override public void run() {
		float k = Math.min(1, (android.os.SystemClock.elapsedRealtime() - rampAt) / (float) SOFT); gain = dimming ? rampFrom * (1 - k) : rampFrom + (1 - rampFrom) * k;
		loud(duck);
		if (k < 1) h.postDelayed(this, 20); else if (dimming) quiet();
	} };
	/** The end of growing quiet: now it really stops. */
	void quiet() {
		h.removeCallbacks(ramp); if (!dimming) return; dimming = false;
		try { if (mp != null && prepared && mp.isPlaying()) mp.pause(); } catch (Exception ignored) {}
		gain = 1; loud(duck); if (!playing) { savePlace(); state(); }
	}
	/** Skipped by hand: the song that was playing goes on for a moment, growing quiet, while the next one is opened. */
	void letGo() {
		dropNext(); tailEnd(); tail = mp; tailVol = duck * gain; tailAt = android.os.SystemClock.elapsedRealtime(); mp = null; h.post(tailing);
	}
	final Runnable tailing = new Runnable() { @Override public void run() {
		if (tail == null) return; float k = (android.os.SystemClock.elapsedRealtime() - tailAt) / (float) SKIP; if (k >= 1) { tailEnd(); return; }
		try { tail.setVolume(tailVol * (1 - k), tailVol * (1 - k)); } catch (Exception ignored) {} h.postDelayed(this, 20);
	} };
	void tailEnd() { h.removeCallbacks(tailing); if (tail != null) try { tail.release(); } catch (Exception ignored) {} tail = null; }

	void pause() {
		boolean go = playing && !dimming && old == null && mp != null && prepared && soft() && left() > SOFT + 300; try { go = go && mp.isPlaying(); } catch (Exception e) { go = false; }
		if (!go) { if (!dimming) pauseNow(); return; }
		if (linked) try { mp.setNextMediaPlayer(null); linked = false; } catch (Exception ignored) {}
		dimming = true; h.removeCallbacks(cross); tick(); playing = false; noisy(false); hold(); save(); brighten(); state(); note(); restLater(REST);
	}
	/** At once: the earphones came out, a call came in, the app was closed. */
	void pauseNow() {
		quiet(); tailEnd();
		wantPlay = false; endFade(); h.removeCallbacks(cross);
		if (mp == null) { h.removeCallbacks(again); buffering = false; }   // was waiting to try the connection again
		if (mp != null && prepared && mp.isPlaying()) mp.pause();
		playing = false; noisy(false); tick(); hold(); save(); state(); note();
		restLater(lostTransient ? REST_CALL : REST);
	}

	void next(boolean byHand) {
		if (trial != null) return;
		JSONObject w = waiting(); if (w != null) { play(w); return; }
		if (order.isEmpty()) {   // only the queue is there: round again, or stop
			if (line.isEmpty()) { if (now != null) { load(0, byHand); } return; }
			boolean go = "all".equals(repeat) || byHand; for (JSONObject o : line) heard(o, false);
			now = line.get(0); heard(now, true); queueVer++; save(); load(0, go); return;
		}
		if (now != null) { now = null; queueVer++; save(); }
		if (pos + 1 < order.size()) { pos++; load(0, true); return; }
		if ("all".equals(repeat) || byHand) {
			if (shuffle) shuffleFrom(order.get((int) (Math.random() * order.size())));
			pos = 0; queueVer++; load(0, byHand ? playing || wantPlay : true);
			return;
		}
		pos = 0; load(0, false);   // the end: stop at the first song
	}

	/** Before a song of the queue comes the queue song before it, or the song it came after. */
	JSONObject before() {
		if (trial != null) return null;
		if (now == null) return pos > 0 ? itemAt(pos - 1) : null;
		int i = line.indexOf(now); return i > 0 && heard(line.get(i - 1)) ? line.get(i - 1) : own();
	}
	void prev() {
		if (mp != null && prepared && mp.getCurrentPosition() > 4000) { seek(0); return; }
		JSONObject b = before(); if (b == null) { seek(0); return; }
		if (now == null) { pos--; load(0, true); return; }
		if (line.contains(now)) heard(now, false);   // it comes again after the one we go back to
		if (b == own()) { now = null; queueVer++; save(); load(0, true); } else play(b);
	}

	void seek(int ms) {
		endFade(); h.removeCallbacks(cross);
		if (mp != null && prepared) { mp.seekTo(Math.max(0, ms)); lastMs = -1; paceFrom = 0; }
		else { seekTo = Math.max(0, ms); prefs().edit().putInt(place(), seekTo).apply(); }
		state(); meta();
	}

	int lastPos() { return prefs().getInt(place(), 0); }

	boolean askFocus() {
		if (focus == null) focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
				.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
				.setOnAudioFocusChangeListener(this, h).setWillPauseWhenDucked(false).build();
		return am.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
	}
	boolean lostTransient;
	@Override public void onAudioFocusChange(int f) {
		if (f == AudioManager.AUDIOFOCUS_LOSS) { lostTransient = false; pauseNow(); }
		else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { if (playing) { lostTransient = true; pauseNow(); } }
		else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) { if (mp != null && playing) loud(.3f); }
		else if (f == AudioManager.AUDIOFOCUS_GAIN) { loud(1f); if (lostTransient) { lostTransient = false; resume(); } }
	}

	final BroadcastReceiver noisyRx = new BroadcastReceiver() {
		@Override public void onReceive(Context c, Intent i) { pauseNow(); }
	};
	void noisy(boolean on) {
		if (on == noisyOn) return; noisyOn = on;
		if (on) {
			IntentFilter f = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
			if (Build.VERSION.SDK_INT >= 33) registerReceiver(noisyRx, f, Context.RECEIVER_EXPORTED); else registerReceiver(noisyRx, f);
		} else { try { unregisterReceiver(noisyRx); } catch (Exception ignored) {} }
	}

	// ---- from one song to the next ----
	int nextPos() {
		if (order.isEmpty() || order.size() < 2 && now == null) return -1;
		if (pos + 1 < order.size()) return pos + 1;
		return "all".equals(repeat) && !shuffle ? 0 : -1;   // shuffle deals a new order at the end, so what comes is not known yet
	}
	JSONObject itemAt(int p) { return p < 0 || p >= order.size() ? null : items.optJSONObject(order.get(p)); }
	JSONObject following() { if (trial != null) return null; JSONObject w = waiting(); return w != null ? w : itemAt(nextPos()); }
	JSONObject nextItem() { if ("one".equals(repeat) || stops()) return null; JSONObject f = following(); return f != null && box && kept(f.optString("k")) > 0 ? null : f; }
	/** The hidden folders have settings of their own: how songs join (plain | gap | fade), and whether the music stops after a song. */
	String join() { return prefs().getString("boxJoin", "plain"); }
	boolean stops() { return trial == null && prefs().getBoolean(box ? "boxStop" : "stop", false); }
	boolean gapless() { return box ? "gap".equals(join()) : prefs().getBoolean("gapless", true); }
	/* Long recordings there go on from where they were left. */
	static final int LONG = 10 * 60 * 1000, KEEP = 200; private JSONObject places;
	private JSONObject places() { if (places == null) try { places = new JSONObject(prefs().getString("boxpos", "{}")); } catch (Exception e) { places = new JSONObject(); } return places; }
	int kept(String k) { return prefs().getBoolean("boxKeep", true) ? places().optInt(k) : 0; }
	void keepAt(int ms) {
		String k = curKey(); if (!box || k == null || !prefs().getBoolean("boxKeep", true)) return;
		try {
			int d = mp.getDuration(); if (d < LONG) return; JSONObject p = places(); p.remove(k); if (ms > 5000 && ms < d - 10000) p.put(k, ms);
			while (p.length() > KEEP) p.remove(p.keys().next());
			prefs().edit().putString("boxpos", p.toString()).apply();
		} catch (Exception ignored) {}
	}
	/** Milliseconds the two songs overlap: songs of one album join without it unless asked, as on the PC. */
	int lead(JSONObject to) {
		int s = box ? "fade".equals(join()) ? prefs().getInt("boxXfade", 5) : 0 : prefs().getInt("xfade", 0); JSONObject c = cur(); if (s <= 0 || to == null || c == null) return 0;
		if (!box && !prefs().getBoolean("xfadeAlbum", false) && c.optString("ak").equals(to.optString("ak"))) return 0;
		int ms = Math.min(12, s) * 1000;
		try { int d = mp.getDuration(); if (d > 0) ms = Math.min(ms, d / 2); if (nxtReady) { d = nxt.getDuration(); if (d > 0) ms = Math.min(ms, d / 2); } } catch (Exception ignored) {}
		return ms;
	}
	int left() { try { int d = mp.getDuration(); return d <= 0 ? Integer.MAX_VALUE : d - mp.getCurrentPosition(); } catch (Exception e) { return Integer.MAX_VALUE; } }

	/** Looks at what comes after this song: fetches the next songs, opens the next one when the end is near, and arranges how they join. */
	void lookAhead() {
		String now = curKey() + "|" + queueVer + "|" + pos + "|" + repeat + "|" + prefs().getBoolean("ahead", true);
		if (!now.equals(looked) || ticks % 15 == 0 || streams && loadedTo >= 95 && !lookedFull) { lookedFull = streams && loadedTo >= 95; fetchAhead(); looked = playing ? now : ""; }   // looks at files, so not every second
		JSONObject to = nextItem(); boolean may = mp != null && prepared && playing && to != null && to != nxtBad && (gapless() || lead(to) > 0);
		if (nxt != null && (!may || to != nxtItem)) dropNext();
		if (!may || old != null) return;
		int left = left();
		if (nxt == null) {
			if (left > 30000) return;
			nxtItem = to; nxtReady = false;
			try { nxt = open(to.optString("k")); nxt.prepareAsync(); hold(); } catch (Exception e) { nxtBad = to; dropNext(); }
			return;
		}
		if (!nxtReady) return;
		int lead = lead(to); boolean link = lead == 0;
		if (link != linked) try { mp.setNextMediaPlayer(link ? nxt : null); linked = link; } catch (Exception e) { linked = false; }
		h.removeCallbacks(cross);
		if (lead > 0 && left < lead + 1600) h.postDelayed(cross, Math.max(0, left - lead));
	}
	String looked = ""; boolean lookedFull;
	final Runnable cross = new Runnable() { @Override public void run() {
		if (nxt == null || !nxtReady || !playing || linked || nxtItem != nextItem()) return;
		int lead = lead(nxtItem), left = left(); if (lead == 0) return;
		if (left > lead + 80) { h.postDelayed(this, left - lead); return; }
		if (left > 250) takeNext(Math.min(lead, left));   // later than that the song simply ends and the next one follows
	} };

	/** The next song is the current one from here on; with fade > 0 the one before goes on, growing quiet. */
	void takeNext(int fade) {
		MediaPlayer before = mp;
		h.removeCallbacks(cross); tick();
		if (line.contains(nxtItem)) { now = nxtItem; heard(now, true); queueVer++; } else { int np = nextPos(); if (now != null) { now = null; queueVer++; } pos = np; }
		mp = nxt; fromAhead = nxtAhead; streams = nxtStreams; tries = 0; heard = true; nxt = null; nxtItem = null; nxtReady = false; linked = false;
		error = ""; counted = false; listened = 0; lastMs = -1; paceFrom = 0; loadedTo = 0; seekTo = 0; errors = 0; prepared = true; playing = true; buffering = false; wantPlay = false;
		prefs().edit().putInt(place(), 0).apply();
		try {
			if (fade > 0) { before.setNextMediaPlayer(null); mp.setVolume(0f, 0f); old = before; fadeMs = fade; } else mp.setVolume(duck, duck);
			mp.start();   // already sounding when the two were joined; this also takes the wake lock
		} catch (Exception e) { old = null; before.release(); load(0, true); return; }
		if (fade > 0) h.post(fader); else before.release();
		hold();
		meta(); save(); state(); note(); fetchAhead();
	}
	// equal-power curves, so the loudness stays even through the change
	final Runnable fader = new Runnable() { @Override public void run() {
		if (old == null || mp == null) return;
		double k; try { k = Math.min(1, mp.getCurrentPosition() / (double) fadeMs); } catch (Exception e) { k = 1; }
		if (k >= 1) { endFade(); return; }
		try { old.setVolume((float) (duck * Math.cos(k * Math.PI / 2)), (float) (duck * Math.cos(k * Math.PI / 2))); mp.setVolume((float) (duck * Math.sin(k * Math.PI / 2)), (float) (duck * Math.sin(k * Math.PI / 2))); } catch (Exception ignored) {}
		h.postDelayed(this, 40);
	} };
	void endFade() {
		h.removeCallbacks(fader); if (old == null) return;
		try { old.release(); } catch (Exception ignored) {} old = null;
		loud(duck);
	}
	void loud(float v) { duck = v; if (mp != null && old == null) try { mp.setVolume(v * gain, v * gain); } catch (Exception ignored) {} }
	void dropNext() {
		h.removeCallbacks(cross);
		if (linked && mp != null) try { mp.setNextMediaPlayer(null); } catch (Exception ignored) {}
		if (nxt != null) try { nxt.release(); } catch (Exception ignored) {}
		nxt = null; nxtItem = null; nxtReady = false; linked = false; hold();
	}
	/** Two songs ahead on Wi-Fi, one on mobile data; not before the song that is playing has come in far enough itself. */
	void fetchAhead() {
		if (!playing || !App.configured(this) || streams && loadedTo < 95 && listened < 20) return;
		List<String> next = new ArrayList<>(), keep = new ArrayList<>();
		if (prefs().getBoolean("ahead", true) && !"one".equals(repeat)) {
			int n = App.metered(this) ? 1 : 2;
			List<JSONObject> come = new ArrayList<>();
			if (trial != null) { n = 0; come.add(rival); }
			for (JSONObject o : line) if (come.size() < n && !heard(o) && o != now) come.add(o);
			for (int d = 1, p = pos + 1; come.size() < n && d < order.size() + (now == null ? 0 : 1); d++, p++) {
				if (p >= order.size()) { if (!"all".equals(repeat) || shuffle) break; p = 0; }
				come.add(itemAt(p));
			}
			for (JSONObject o : come) { String k = o == null ? "" : o.optString("k"); if (!k.isEmpty() && !App.music(k).isFile() && !next.contains(k)) next.add(k); }
		}
		if (curKey() != null) keep.add(curKey()); if (before() != null) keep.add(before().optString("k"));
		if (trial != null) { JSONObject was = now != null ? now : own(); if (was != null) keep.add(was.optString("k")); if (rival != null) keep.add(rival.optString("k")); }
		next.removeAll(keep.subList(0, Math.min(1, keep.size())));   // the song that is playing is on its way already
		ahead.want(App.net(this), next, keep);
	}

	// counts a play after half the song (at most 30 seconds) has really been heard, like the PC does
	final Runnable ticker = new Runnable() { @Override public void run() { tick(); state(true); if (playing) lookAhead(); if (playing) h.postDelayed(this, 1000); } };
	int ticks;
	/* How far the sound has fallen behind the clock. The place Android gives wavers a little, so a lag counts only when it is still there a second later. */
	long paceFrom; int paceAt, lagSeen, warm;
	void pace(int now, long clock) {
		if (paceFrom == 0 && ++warm < 4) return;   // the first moments after starting always lag a little
		if (paceFrom == 0 || old != null || buffering || clock - paceFrom > 60000) { paceFrom = clock; paceAt = now; lagSeen = warm = 0; return; }
		int lag = (int) (clock - paceFrom) - (now - paceAt);
		if (lag < Hitch.LEAST || lag > 5000 || clock - paceFrom < 3000) { lagSeen = 0; if (lag < 0 || lag > 5000) { paceFrom = clock; paceAt = now; } return; }
		if (lagSeen == 0) { lagSeen = lag; return; }
		JSONObject c = cur(); final JSONObject o = new JSONObject();
		try { o.put("ms", Math.min(lag, lagSeen)).put("t", c == null || box ? "" : c.optString("t")).put("pos", now).put("src", streams ? "pc" : fromAhead ? "ahead" : "file").put("get", ahead.working()).put("off", !watched).put("end", left() < 32000); } catch (Exception ignored) {}
		App.IO.execute(() -> Hitch.add(Player.this, o)); paceFrom = clock; paceAt = now; lagSeen = 0;
	}
	void tick() {
		if (mp == null || !prepared) return;
		int now;
		try { now = mp.getCurrentPosition(); } catch (Exception e) { return; }
		long clock = android.os.SystemClock.elapsedRealtime();
		if (lastMs >= 0 && playing) { int d = now - lastMs; if (d > 0 && d < 2500) listened += d / 1000.0; pace(now, clock); } else paceFrom = 0;
		lastMs = now; ticks++;
		if (listened > 5) tries = 0;   // going well again
		if (ticks % 5 == 0) savePlace();
		if (counted || box) return;
		int dur = 0; try { dur = mp.getDuration(); } catch (Exception ignored) {}
		double need = dur > 0 ? Math.min(30, dur / 2000.0) : 30;
		if (listened >= need) {
			counted = true; String k = curKey(); countedKey = k;
			if (k != null) {
				try { Ops.add(this, new JSONObject().put("t", "play").put("k", k).put("day", App.today())); } catch (Exception ignored) {}
				Ops.flush(this);
			}
		}
	}

	// ---- what the screen, the notification and the lock screen show ----
	String stateJson() {
		JSONObject s = new JSONObject();
		try {
			JSONObject c = cur();
			s.put("item", c == null ? JSONObject.NULL : c); s.put("trial", trial != null); s.put("box", box);
			int left = 0; for (JSONObject o : line) if (!heard(o) && o != now) left++;
			s.put("pos", line.indexOf(now)); s.put("n", line.size()); s.put("nl", left); s.put("qv", queueVer);   // of the queue
			JSONObject a = following(), b = before(); s.put("nx", a == null ? JSONObject.NULL : a); s.put("pv", b == null ? JSONObject.NULL : b);
			s.put("playing", playing); s.put("buffering", buffering && (wantPlay || playing)); s.put("err", error);
			int at = 0, dur = 0;
			if (mp != null && prepared) { try { at = mp.getCurrentPosition(); dur = mp.getDuration(); } catch (Exception ignored) {} }
			else at = mp != null ? seekTo : (c == null ? 0 : lastPos());
			if (dur <= 0 && c != null) dur = c.optInt("d") * 1000;
			s.put("at", at); s.put("dur", dur); s.put("shuffle", shuffle); s.put("repeat", repeat);
			s.put("counted", counted ? countedKey : JSONObject.NULL);
		} catch (Exception ignored) {}
		return s.toString();
	}
	/** The app is on the screen. While it is not, the page is told only what changes, not every second that passes. */
	static volatile boolean watched = true;
	boolean toldCount;
	void state() { state(false); }
	void state(boolean second) {
		Listener l = listener; if (l != null && (!second || watched || counted != toldCount)) { toldCount = counted; l.onState(stateJson()); }
		if (second && ticks % 10 != 0) return;   // Android counts the seconds on by itself
		PlaybackState.Builder b = new PlaybackState.Builder()
				.setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT
						| PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO | PlaybackState.ACTION_STOP);
		long at = 0; try { if (mp != null && prepared) at = mp.getCurrentPosition(); } catch (Exception ignored) {}
		boolean stuck = buffering && (playing || wantPlay);
		b.setState(stuck ? PlaybackState.STATE_BUFFERING : playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, at, playing && !stuck ? 1f : 0f);
		// two more buttons on the phone's own media player (it takes them from here since Android 13)
		b.addCustomAction(new PlaybackState.CustomAction.Builder("shuffle", shuffle ? "셔플 끄기" : "셔플 켜기", shuffle ? R.drawable.ic_shuffle : R.drawable.ic_shuffle_off).build());
		b.addCustomAction(new PlaybackState.CustomAction.Builder("repeat", "반복", "one".equals(repeat) ? R.drawable.ic_repeat_one : "off".equals(repeat) ? R.drawable.ic_repeat_off : R.drawable.ic_repeat).build());
		session.setPlaybackState(b.build());
	}

	/** The queue as the screen asks for it (from another thread): written anew at every change, never put together while it changes. */
	static volatile String shown;
	static String queueJson() { String s = shown; return self == null || s == null ? "{\"items\":[],\"pos\":-1}" : s; }
	void show() {
		try { shown = new JSONObject().put("items", new JSONArray(line)).put("pos", line.indexOf(now)).put("qv", queueVer).toString(); } catch (Exception ignored) {}
	}


	String toldMeta; Bitmap toldArt;
	void meta() {
		JSONObject c = open(cur()); if (c == null) return;
		if (box) { art = null; artFor = ""; }
		String ak = c.optString("ak");
		if (!ak.equals(artFor)) {
			art = null; artFor = null;   // not here yet: looked for again the next time
			File f = App.cover(this, ak, c.optString("cv"));
			if (f.isFile()) try { art = BitmapFactory.decodeFile(f.getPath()); artFor = ak; } catch (Exception ignored) {}
			else { File in = Art.here(this, c); if (in != null) try { art = Art.read(in, 320); } catch (Exception ignored) {} Art.fetch(this, c, () -> h.post(() -> { if (self == this) { meta(); note(); } })); }
		}
		long dur = 0; try { if (mp != null && prepared) dur = mp.getDuration(); } catch (Exception ignored) {}
		if (dur <= 0) dur = c.optInt("d") * 1000L;
		MediaMetadata.Builder m = new MediaMetadata.Builder()
				.putString(MediaMetadata.METADATA_KEY_TITLE, c.optString("t"))
				.putString(MediaMetadata.METADATA_KEY_ARTIST, c.optString("ar"))
				.putString(MediaMetadata.METADATA_KEY_ALBUM, c.optString("al"))
				.putLong(MediaMetadata.METADATA_KEY_DURATION, dur);
		if (art != null) m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
		String what = c.optString("k") + "|" + c.optString("t") + "|" + c.optString("ar") + "|" + c.optString("al") + "|" + dur;
		if (!what.equals(toldMeta) || art != toldArt) { toldMeta = what; toldArt = art; session.setMetadata(m.build()); }   // the picture goes along each time: only when there is something new
		Widget.refresh(this);
	}

	PendingIntent act(String a, int code) {
		return PendingIntent.getService(this, code, new Intent(this, Player.class).setAction(a), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
	}
	Notification build() {
		JSONObject c = open(cur());
		Notification.Builder b = new Notification.Builder(this, CH)
				.setSmallIcon(R.drawable.ic_note)
				.setContentTitle(c == null ? "사운드 아카이브" : c.optString("t"))
				.setContentText(c == null ? "" : c.optString("ar") + (c.optString("al").isEmpty() ? "" : " - " + c.optString("al")))
				.setLargeIcon(art)
				.setVisibility(Notification.VISIBILITY_PUBLIC)
				.setOngoing(playing)
				.setShowWhen(false)
				.setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE))
				.setDeleteIntent(act("close", 9))
				.addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.ic_prev), "이전 곡", act("prev", 1)).build())
				.addAction(new Notification.Action.Builder(Icon.createWithResource(this, playing ? R.drawable.ic_pause : R.drawable.ic_play), playing ? "일시정지" : "재생", act("toggle", 2)).build())
				.addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.ic_next), "다음 곡", act("next", 3)).build())
				.setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0, 1, 2));
		return b.build();
	}
	void note() {
		if (cur() == null) return;
		NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
		try { nm.notify(NOTE, build()); } catch (Exception ignored) {}
	}
	void goForeground() {
		h.removeCallbacks(rest);
		if (foreground) { note(); return; }
		try {
			if (Build.VERSION.SDK_INT >= 29) startForeground(NOTE, build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
			else startForeground(NOTE, build());
			foreground = true;
		} catch (Exception e) { note(); }
	}

	void stopAll() {
		pauseNow(); release(); h.removeCallbacks(rest); if (foreground) { stopForeground(STOP_FOREGROUND_REMOVE); foreground = false; }
		NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE); nm.cancel(NOTE);
		stopSelf();
	}

	void release() {
		h.removeCallbacks(ramp); dimming = false; gain = 1; h.removeCallbacks(ticker); h.removeCallbacks(slow); h.removeCallbacks(again); h.removeCallbacks(skip); dropNext(); nxtBad = null; h.removeCallbacks(fader);
		if (old != null) { try { old.release(); } catch (Exception ignored) {} old = null; }
		if (mp != null) { try { mp.release(); } catch (Exception ignored) {} mp = null; }
		prepared = false; playing = false; hold();
	}

	// ---- the queue survives the app being closed ----
	SharedPreferences prefs() { return App.prefs(this); }
	/* The list itself is in a file of its own, written only when it changes: with thousands of songs it is large, and the settings are
	   written as a whole every time. The place in the song goes with the settings. */
	static volatile String kept;   // what the file holds, or will in a moment
	private static final java.util.concurrent.ExecutorService WRITER = java.util.concurrent.Executors.newSingleThreadExecutor();
	int keptVer = -1;
	JSONArray itemsOf; String itemsText = "[]";   // thousands of songs, the same from one queue song to the next
	static File queueFile(Context c) { return new File(c.getFilesDir(), "queue.json"); }
	void save() {
		if (box) { if (keptVer != queueVer) { keptVer = queueVer; show(); } savePlace(); return; }
		if (keptVer != queueVer) {
			keptVer = queueVer; show(); if (itemsOf != items){ itemsText = items.toString(); itemsOf = items; } JSONArray o = new JSONArray(); for (int k : order) o.put(k);
			final String s; try { s = "{\"items\":" + itemsText + "," + new JSONObject().put("order", o).put("line", new JSONArray(line)).put("now", now == null ? JSONObject.NULL : now).put("at", line.indexOf(now)).toString().substring(1); } catch (Exception e) { return; }
			kept = s; final File f = queueFile(this);
			WRITER.execute(() -> { try { App.writeFile(f, s.getBytes("UTF-8")); } catch (Exception ignored) {} });
		}
		savePlace();
	}
	void savePlace() {
		if (box) { if (mp != null && prepared) try { int at = mp.getCurrentPosition(); prefs().edit().putInt(place(), at).apply(); if (playing || at > 0) keepAt(at); } catch (Exception ignored) {} return; }
		SharedPreferences.Editor e = prefs().edit().putInt("pp", pos).putBoolean("psh", shuffle).putString("prep", repeat);
		if (mp != null && prepared) try { e.putInt(place(), mp.getCurrentPosition()); } catch (Exception ignored) {}
		else if (cur() == null) e.putInt(place(), 0);
		e.apply();
	}
	/** {items, order} as last saved; older versions kept them with the settings. */
	static JSONObject stored(Context c) {
		try {
			if (kept == null) { File f = queueFile(c); if (f.isFile()) kept = new String(App.readFile(f), "UTF-8"); }
			if (kept != null) return new JSONObject(kept);
			SharedPreferences p = App.prefs(c);
			return new JSONObject().put("items", new JSONArray(p.getString("pq", "[]"))).put("order", new JSONArray(p.getString("po", "[]")));
		} catch (Exception e) { return new JSONObject(); }
	}
	static JSONArray part(JSONObject o, String k) { JSONArray a = o.optJSONArray(k); return a == null ? new JSONArray() : a; }
	void restore() {
		SharedPreferences p = prefs();
		try {
			JSONObject s = stored(this); items = part(s, "items"); JSONArray o = part(s, "order");
			order = new ArrayList<>(); for (int k = 0; k < o.length(); k++) if (o.getInt(k) < items.length()) order.add(o.getInt(k));
			pos = Math.min(p.getInt("pp", -1), order.size() - 1); if (pos < 0 && !order.isEmpty()) pos = 0;
			List<JSONObject> were = new ArrayList<>(); JSONArray l = part(s, "line"); for (int k = 0; k < l.length(); k++) if (l.optJSONObject(k) != null) were.add(l.getJSONObject(k)); line = new java.util.concurrent.CopyOnWriteArrayList<>(were);
			int at = s.optInt("at", -1); now = at >= 0 && at < line.size() ? line.get(at) : s.optJSONObject("now");
			shuffle = p.getBoolean("psh", false); repeat = p.getString("prep", "all");
			if (p.contains("pq")) { save(); p.edit().remove("pq").remove("po").apply(); } else keptVer = queueVer;
		} catch (Exception e) { items = new JSONArray(); order = new ArrayList<>(); pos = -1; line = new java.util.concurrent.CopyOnWriteArrayList<>(); now = null; }
		show();
	}
	/** What the mini player shows before the service has started (right after the app opens). */
	static String saved(Context c) {
		Player on = self;   // asked by the page on a thread of its own: a song may change at that very moment, then it is read once more
		if (on != null) for (int n = 0; ; n++) try { return on.stateJson(); } catch (RuntimeException e) { if (n > 4) return "{\"item\":null}"; }
		SharedPreferences p = App.prefs(c);
		JSONObject s = new JSONObject();
		try {
			JSONObject q = stored(c); JSONArray items = part(q, "items"), o = part(q, "order");
			int pos = p.getInt("pp", -1);
			JSONObject item = pos >= 0 && pos < o.length() ? items.optJSONObject(o.getInt(pos)) : null;
			if (q.optJSONObject("now") != null) item = q.optJSONObject("now");
			JSONArray l = part(q, "line"); int left = 0; for (int k = 0; k < l.length(); k++) if (l.optJSONObject(k) != null && !heard(l.optJSONObject(k))) left++;
			s.put("item", item == null ? JSONObject.NULL : item); s.put("pos", q.optInt("at", -1)); s.put("n", l.length()); s.put("nl", left); s.put("qv", 0);
			JSONObject own = q.optJSONObject("now"), a = null, b = null; int at = q.optInt("at", -1);
			for (int k = 0; k < l.length() && a == null; k++) { JSONObject x = l.optJSONObject(k); if (x != null && k != at && !heard(x)) a = x; }
			if (a == null && pos + 1 < o.length()) a = items.optJSONObject(o.getInt(pos + 1));
			if (own == null) b = pos > 0 && pos <= o.length() ? items.optJSONObject(o.getInt(pos - 1)) : null;
			else { b = at > 0 ? l.optJSONObject(at - 1) : null; if ((b == null || !heard(b)) && pos >= 0 && pos < o.length()) b = items.optJSONObject(o.getInt(pos)); }
			s.put("nx", a == null ? JSONObject.NULL : a); s.put("pv", b == null ? JSONObject.NULL : b);
			s.put("playing", false); s.put("buffering", false); s.put("err", "");
			s.put("at", p.getInt("pt", 0)); s.put("dur", item == null ? 0 : item.optInt("d") * 1000);
			s.put("shuffle", p.getBoolean("psh", false)); s.put("repeat", p.getString("prep", "all")); s.put("counted", JSONObject.NULL);
		} catch (Exception ignored) {}
		return s.toString();
	}
	static String savedQueue(Context c) {
		if (self != null) return queueJson();
		try { JSONObject q = stored(c); return new JSONObject().put("items", part(q, "line")).put("pos", q.optInt("at", -1)).put("qv", 0).toString(); } catch (Exception e) { return "{\"items\":[],\"pos\":-1}"; }
	}

	@Override public void onTaskRemoved(Intent root) { if (!playing) stopAll(); }

	@Override public void onDestroy() {
		save(); release(); tailEnd(); h.removeCallbacksAndMessages(null); noisy(false); ahead.close();
		if (focus != null) am.abandonAudioFocusRequest(focus);
		session.release();
		if (self == this) self = null;
		super.onDestroy();
	}
}
