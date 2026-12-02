package com.bear.soundarchive;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The phone helper: sync stars, play counts and playlists with SOUND ARCHIVE, and fetch the music picked on the PC. */
public class MainActivity extends Activity {

	final ExecutorService bg = Executors.newSingleThreadExecutor();
	final Handler ui = new Handler(Looper.getMainLooper());
	Ui u;
	SharedPreferences prefs;

	LinearLayout page, connectCard, statusRow, syncCard, syncResult, conflictBox, musicCard, musicInfo, differBox, extrasBox, settingsCard;
	TextView statusText, syncBtn, syncNote, musicBtn, musicNote, progressText, updateBtn, pcLine;
	ProgressBar progress;
	View statusDot;
	EditText hostField, codeField;
	boolean busy, stopFetch;
	Music.Check lastCheck;
	Updater.Release newer;
	boolean updating;

	@Override
	protected void onCreate(Bundle saved) {
		super.onCreate(saved);
		u = new Ui(this);
		prefs = getSharedPreferences("sa", MODE_PRIVATE);
		getWindow().setStatusBarColor(Ui.BG);
		getWindow().setNavigationBarColor(Ui.BG);

		ScrollView scroll = new ScrollView(this);
		scroll.setBackgroundColor(Ui.BG);
		scroll.setFillViewport(true);
		page = u.col();
		page.setPadding(u.dp(18), u.dp(22), u.dp(18), u.dp(40));
		scroll.addView(page);
		setContentView(scroll);

		page.addView(header());
		updateBtn = u.button("", true);
		updateBtn.setVisibility(View.GONE);
		updateBtn.setOnClickListener(v -> startUpdate());
		page.addView(updateBtn, u.wide(14));

		page.addView(connectCard = connectCard(), u.wide(18));
		page.addView(statusRow = statusRow(), u.wide(16));
		page.addView(syncCard = syncCard(), u.wide(12));
		page.addView(musicCard = musicCard(), u.wide(12));
		page.addView(settingsCard = settingsCard(), u.wide(12));
		settingsCard.setVisibility(View.GONE);
		showConnected(configured());
	}

	@Override
	protected void onResume() {
		super.onResume();
		checkUpdate(false);
		if (configured()) hello(false);
	}

	boolean configured() { return !prefs.getString("host", "").isEmpty() && !prefs.getString("code", "").isEmpty(); }
	Net net() { return new Net(prefs.getString("host", ""), prefs.getString("code", "")); }
	void run(Runnable r) { bg.execute(() -> { try { r.run(); } catch (Throwable t) { ui.post(() -> toast(t.getMessage())); } }); }
	void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

	// ---------- header ----------
	View header() {
		LinearLayout r = u.row();
		ImageView logo = new ImageView(this);
		logo.setImageResource(R.drawable.ic_app);
		r.addView(logo, new LinearLayout.LayoutParams(u.dp(40), u.dp(40)));
		LinearLayout t = u.col();
		t.setPadding(u.dp(12), 0, 0, 0);
		SpannableStringBuilder name = new SpannableStringBuilder("Sound Archive");
		name.setSpan(new ForegroundColorSpan(Ui.MUTED), 6, 13, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
		TextView title = u.text("", 22, Ui.INK, true); title.setText(name);
		t.addView(title);
		t.addView(u.text("폰 도우미 · Poweramp 연결", 12.5f, Ui.DIM, false));
		r.addView(t, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
		TextView gear = u.text("설정", 13.5f, Ui.MUTED, true);
		gear.setPadding(u.dp(14), u.dp(8), u.dp(14), u.dp(8));
		gear.setBackground(u.round(Ui.CARD, 99, Ui.LINE));
		gear.setOnClickListener(v -> settingsCard.setVisibility(settingsCard.getVisibility() == View.VISIBLE ? View.GONE : View.VISIBLE));
		r.addView(gear);
		return r;
	}

	// ---------- connection ----------
	LinearLayout connectCard() {
		LinearLayout c = u.card();
		c.addView(u.kicker("PC 연결"));
		c.addView(u.text("사운드 아카이브와 연결하기", 19, Ui.INK, true), u.wide(4));
		c.addView(u.text("PC의 사운드 아카이브에서 옵션 → 「폰 연결」을 켜면 나오는 주소와 연결 코드를 넣어 주세요. 폰의 테일스케일도 켜져 있어야 해요.", 13.5f, Ui.MUTED, false), u.wide(6));
		hostField = u.field("PC 주소 (예: 100.101.102.103)", false);
		hostField.setText(prefs.getString("host", ""));
		c.addView(hostField, u.wide(14));
		codeField = u.field("연결 코드 6자리", true);
		codeField.setText(prefs.getString("code", ""));
		c.addView(codeField, u.wide(8));
		TextView go = u.button("연결 확인", true);
		go.setOnClickListener(v -> {
			prefs.edit().putString("host", hostField.getText().toString().trim()).putString("code", codeField.getText().toString().replace(" ", "").trim()).apply();
			hello(true);
		});
		c.addView(go, u.wide(14));
		return c;
	}

	LinearLayout statusRow() {
		LinearLayout r = u.row();
		r.setPadding(u.dp(4), 0, u.dp(4), 0);
		statusDot = u.dot(Ui.DIM);
		r.addView(statusDot);
		statusText = u.text("PC 확인 중…", 13.5f, Ui.MUTED, false);
		r.addView(statusText);
		return r;
	}

	void showConnected(boolean on) {
		connectCard.setVisibility(on ? View.GONE : View.VISIBLE);
		statusRow.setVisibility(on ? View.VISIBLE : View.GONE);
		syncCard.setVisibility(on ? View.VISIBLE : View.GONE);
		musicCard.setVisibility(on ? View.VISIBLE : View.GONE);
	}

	void hello(boolean loud) {
		if (loud && !configured()) { toast("PC 주소와 연결 코드를 넣어 주세요"); return; }
		bg.execute(() -> {
			try {
				JSONObject j = net().get("/hello");
				String pc = j.optString("pc", "PC");
				prefs.edit().putString("pc", pc).apply();
				ui.post(() -> {
					setStatus(true, pc + " · 사운드 아카이브 " + j.optString("version"));
					showConnected(true);
					if (loud) toast("연결됐어요");
				});
			} catch (Exception e) {
				String why = Net.why(e);
				ui.post(() -> { setStatus(false, why); if (loud) toast(why); });
			}
		});
	}

	void setStatus(boolean ok, String s) {
		statusDot.setBackground(u.round(ok ? Ui.GOOD : Ui.BAD, 99, 0));
		statusText.setText(ok ? "연결됨 · " + s : s);
		statusText.setTextColor(ok ? Ui.MUTED : Ui.BAD);
	}

	// ---------- sync ----------
	LinearLayout syncCard() {
		LinearLayout c = u.card();
		c.addView(u.kicker("동기화"));
		c.addView(u.text("별점 · 재생 횟수 · 재생목록", 19, Ui.INK, true), u.wide(4));
		syncNote = u.text(lastSyncText(), 13.5f, Ui.MUTED, false);
		c.addView(syncNote, u.wide(6));
		syncBtn = u.button("지금 동기화", true);
		syncBtn.setOnClickListener(v -> sync());
		c.addView(syncBtn, u.wide(14));
		conflictBox = u.col(); c.addView(conflictBox, u.wide(0));
		syncResult = u.col(); c.addView(syncResult, u.wide(6));
		return c;
	}

	String lastSyncText() {
		long t = prefs.getLong("lastSync", 0);
		return t == 0 ? "아직 동기화한 적이 없어요. 처음 한 번은 폰과 PC의 기록을 모두 합쳐요."
			: "마지막 동기화 " + new SimpleDateFormat("M월 d일 HH:mm", Locale.KOREA).format(new Date(t));
	}

	void sync() {
		if (busy) return;
		if (!Pa.installed(this)) { toast("Poweramp가 설치되어 있지 않아요"); return; }
		busy = true;
		syncBtn.setText("PC와 맞춰 보는 중…");
		syncResult.removeAllViews(); conflictBox.removeAllViews();
		bg.execute(() -> {
			Sync s = new Sync(this, net());
			try {
				JSONObject plan = s.ask();
				JSONArray cf = plan.optJSONArray("conflicts");
				if (cf != null && cf.length() > 0) ui.post(() -> askConflicts(s, cf));
				else finishSync(s, new JSONObject());
			} catch (SecurityException e) {
				Pa.askPermission(this);
				ui.post(() -> { busy = false; syncBtn.setText("지금 동기화");
					note(syncResult, "Poweramp에 접근 허용을 요청했어요. Poweramp 화면에 뜨는 창에서 허용을 누른 뒤 다시 동기화해 주세요.", Ui.WARN);
					try { Pa.askPermissionScreen(this); } catch (Exception ignored) {} });
			} catch (Exception e) {
				String why = Net.why(e);
				ui.post(() -> { busy = false; syncBtn.setText("지금 동기화"); note(syncResult, why, Ui.BAD); });
			}
		});
	}

	void finishSync(Sync s, JSONObject choices) {
		try {
			JSONObject r = s.finish(choices);
			JSONObject sm = r.optJSONObject("summary");
			prefs.edit().putLong("lastSync", System.currentTimeMillis()).apply();
			ui.post(() -> { busy = false; syncBtn.setText("지금 동기화"); syncNote.setText(lastSyncText()); conflictBox.removeAllViews(); showSummary(sm); });
		} catch (Exception e) {
			String why = Net.why(e);
			ui.post(() -> { busy = false; syncBtn.setText("지금 동기화"); note(syncResult, "동기화를 끝내지 못했어요: " + why, Ui.BAD); });
		}
	}

	void showSummary(JSONObject sm) {
		syncResult.removeAllViews();
		if (sm == null) return;
		int toPhone = sm.optInt("toPhoneRatings") , toPc = sm.optInt("toPcRatings"), cf = sm.optInt("conflicts");
		int nothing = toPhone + toPc + cf + sm.optInt("toPcPlays") + sm.optInt("toPhoneCounts") + sm.optInt("lists");
		View line = new View(this); line.setBackgroundColor(Ui.LINE);
		syncResult.addView(line, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 1));
		if (nothing == 0) { note(syncResult, "양쪽이 이미 같아요. 바뀐 것이 없어요.", Ui.GOOD); }
		syncResult.addView(u.stat("맞춘 곡", sm.optInt("matched") + "곡", Ui.INK));
		if (toPc > 0) syncResult.addView(u.stat("폰 → PC 별점", toPc + "곡", Ui.INK));
		if (toPhone > 0) syncResult.addView(u.stat("PC → 폰 별점", toPhone + "곡", Ui.INK));
		if (cf > 0) syncResult.addView(u.stat("겹친 별점 고름", cf + "곡", Ui.INK));
		if (sm.optInt("toPcPlays") > 0) syncResult.addView(u.stat("폰에서 들은 횟수 → PC", "+" + sm.optInt("toPcPlays") + "회", Ui.INK));
		if (sm.optInt("toPhoneCounts") > 0) syncResult.addView(u.stat("재생 횟수 맞춤", sm.optInt("toPhoneCounts") + "곡", Ui.INK));
		if (sm.optInt("lists") > 0) syncResult.addView(u.stat("재생목록", sm.optInt("lists") + "개 바뀜", Ui.INK));
		if (sm.optInt("unmatched") > 0) syncResult.addView(u.stat("PC에서 못 찾은 곡", sm.optInt("unmatched") + "곡", Ui.MUTED));
	}

	/** Songs whose stars were changed differently on both sides: the person picks one side per song. */
	void askConflicts(Sync s, JSONArray cf) {
		conflictBox.removeAllViews();
		syncBtn.setText("겹친 별점을 골라 주세요");
		note(conflictBox, "양쪽에서 다르게 바꾼 별점이 " + cf.length() + "곡 있어요. 남길 쪽을 눌러 주세요. 안 고르면 PC 쪽을 남겨요.", Ui.WARN);
		JSONObject choices = new JSONObject();
		for (int k = 0; k < cf.length(); k++) {
			JSONObject x = cf.optJSONObject(k); if (x == null) continue;
			String key = x.optString("k");
			LinearLayout item = u.col();
			item.setBackground(u.round(Ui.CARD_HI, 14, 0));
			item.setPadding(u.dp(14), u.dp(12), u.dp(14), u.dp(12));
			TextView t = u.text(x.optString("title"), 15, Ui.INK, true); t.setSingleLine(true); t.setEllipsize(android.text.TextUtils.TruncateAt.END);
			item.addView(t);
			TextView sub = u.text(x.optString("sub"), 12.5f, Ui.DIM, false); sub.setSingleLine(true); sub.setEllipsize(android.text.TextUtils.TruncateAt.END);
			item.addView(sub);
			LinearLayout chips = u.row();
			TextView pc = u.chip("PC " + starText(x.optDouble("pc")), true), ph = u.chip("폰 " + starText(x.optDouble("phone")), false);
			try { choices.put(key, "pc"); } catch (Exception ignored) {}
			pc.setOnClickListener(v -> { pick(choices, key, "pc"); restyle(pc, true); restyle(ph, false); });
			ph.setOnClickListener(v -> { pick(choices, key, "phone"); restyle(pc, false); restyle(ph, true); });
			chips.addView(pc); LinearLayout.LayoutParams gap = new LinearLayout.LayoutParams(-2, -2); gap.leftMargin = u.dp(8); chips.addView(ph, gap);
			item.addView(chips, u.wide(10));
			conflictBox.addView(item, u.wide(8));
		}
		TextView go = u.button("고른 대로 동기화 마치기", true);
		go.setOnClickListener(v -> { go.setEnabled(false); go.setText("마무리하는 중…"); bg.execute(() -> finishSync(s, choices)); });
		conflictBox.addView(go, u.wide(12));
	}

	void pick(JSONObject o, String k, String v) { try { o.put(k, v); } catch (Exception ignored) {} }
	void restyle(TextView chip, boolean on) { chip.setTextColor(on ? Ui.ON_ACC : Ui.INK); chip.setBackground(u.round(on ? Ui.ACC : Ui.CARD_HI, 99, on ? 0 : Ui.LINE)); }
	static String starText(double v) { return v <= 0 ? "별점 없음" : "★" + (v == Math.floor(v) ? String.valueOf((int) v) : String.valueOf(v)); }

	void note(LinearLayout box, String s, int color) {
		TextView t = u.text(s, 13.5f, color, false);
		t.setPadding(0, u.dp(8), 0, u.dp(4));
		box.addView(t);
	}

	// ---------- music ----------
	LinearLayout musicCard() {
		LinearLayout c = u.card();
		c.addView(u.kicker("음악 받기"));
		c.addView(u.text("PC에서 고른 음악을 폰으로", 19, Ui.INK, true), u.wide(4));
		musicNote = u.text("PC의 사운드 아카이브에서 앨범·곡·폴더를 오른쪽 클릭해 「폰에 넣기」로 고르면, 여기서 받을 수 있어요. 폰의 Music 폴더에 PC와 같은 폴더 구조로 들어가요.", 13.5f, Ui.MUTED, false);
		c.addView(musicNote, u.wide(6));
		musicInfo = u.col(); c.addView(musicInfo, u.wide(6));
		progress = u.bar(); progress.setVisibility(View.GONE);
		c.addView(progress, u.wide(10));
		progressText = u.text("", 12.5f, Ui.MUTED, false); progressText.setVisibility(View.GONE);
		c.addView(progressText, u.wide(4));
		musicBtn = u.button("받을 곡 확인", false);
		musicBtn.setOnClickListener(v -> musicAction());
		c.addView(musicBtn, u.wide(12));
		differBox = u.col(); c.addView(differBox, u.wide(0));
		extrasBox = u.col(); c.addView(extrasBox, u.wide(0));
		return c;
	}

	boolean storageOk() {
		if (Build.VERSION.SDK_INT >= 30) {
			if (Environment.isExternalStorageManager()) return true;
			new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
				.setTitle("파일 접근 허용이 필요해요")
				.setMessage("폰의 Music 폴더에 음악을 넣고 정리하려면 「모든 파일 접근」을 한 번 허용해야 해요. 다음 화면에서 이 앱을 켜고 돌아와 주세요.")
				.setPositiveButton("허용하러 가기", (d, w) -> {
					try { startActivity(new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getPackageName()))); }
					catch (Exception e) { startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION)); }
				}).setNegativeButton("나중에", null).show();
			return false;
		}
		if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED) return true;
		requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
		return false;
	}

	void musicAction() {
		if (busy) { if (progress.getVisibility() == View.VISIBLE) { stopFetch = true; musicBtn.setText("멈추는 중…"); } return; }
		if (!storageOk()) return;
		if (lastCheck != null && !lastCheck.get.isEmpty()) fetch(lastCheck.get);
		else checkMusic();
	}

	void checkMusic() {
		busy = true; musicBtn.setText("PC 목록과 비교하는 중…");
		musicInfo.removeAllViews(); differBox.removeAllViews(); extrasBox.removeAllViews();
		bg.execute(() -> {
			try {
				Music m = new Music(this, net());
				Music.Check c = m.check();
				List<Music.Extra> extras = m.extras(c);
				ui.post(() -> { busy = false; lastCheck = c; showCheck(c, extras); });
			} catch (Exception e) {
				String why = Net.why(e);
				ui.post(() -> { busy = false; musicBtn.setText("받을 곡 확인"); note(musicInfo, why, Ui.BAD); });
			}
		});
	}

	void showCheck(Music.Check c, List<Music.Extra> extras) {
		musicInfo.removeAllViews(); differBox.removeAllViews();
		musicInfo.addView(u.stat("새로 받을 파일", c.get.size() + "개 · " + size(c.bytes), Ui.INK));
		musicInfo.addView(u.stat("이미 있는 파일", c.have + "개", Ui.MUTED));
		if (!c.differ.isEmpty()) musicInfo.addView(u.stat("폰에서 바뀐 파일", c.differ.size() + "개", Ui.WARN));
		musicBtn.setText(c.get.isEmpty() ? "다시 확인" : "받기 (" + size(c.bytes) + ")");
		if (!c.differ.isEmpty()) {
			note(differBox, "폰에 있는 파일이 PC와 달라요(Poweramp에서 커버·가사·태그를 고쳤거나, 예전에 직접 넣은 다른 파일이에요). 그대로 두거나 PC 것으로 바꿀 수 있어요.", Ui.MUTED);
			TextView b = u.button("PC 것으로 바꾸기 (" + c.differ.size() + "개)", false);
			b.setOnClickListener(v -> new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
				.setMessage("폰의 파일 " + c.differ.size() + "개를 PC 파일로 바꿀까요? 폰에서 고친 내용은 사라져요.")
				.setPositiveButton("바꾸기", (d, w) -> { List<Music.Item> all = new ArrayList<>(c.differ); all.addAll(c.get); c.differ.clear(); fetch(all); })
				.setNegativeButton("그대로 두기", null).show());
			differBox.addView(b, u.wide(8));
		}
		showExtras(extras);
	}

	void fetch(List<Music.Item> items) {
		boolean wifiOnly = prefs.getBoolean("wifiOnly", true);
		if (wifiOnly && !Music.onWifi(this)) { toast("와이파이에서만 받도록 되어 있어요. 와이파이에 연결한 뒤 다시 눌러 주세요."); return; }
		busy = true; stopFetch = false;
		progress.setVisibility(View.VISIBLE); progressText.setVisibility(View.VISIBLE);
		progress.setProgress(0); musicBtn.setText("멈추기");
		getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
		bg.execute(() -> {
			String err = null; int n = 0;
			Music m = new Music(this, net());
			try {
				m.loadManifest();
				n = m.fetch(items, wifiOnly, new Music.Progress() {
					long lastPaint;
					public void at(long done, long total, int file, int files, String name) {
						long now = System.currentTimeMillis(); if (now - lastPaint < 200) return; lastPaint = now;
						ui.post(() -> { progress.setProgress(total > 0 ? (int) (done * 1000 / total) : 0);
							progressText.setText(file + " / " + files + " · " + size(done) + " / " + size(total) + "\n" + name); });
					}
					public boolean stop() { return stopFetch; }
				});
			} catch (Exception e) { err = Net.why(e); }
			if (n > 0) Pa.rescan(this);
			String fe = err; int fn = n;
			ui.post(() -> {
				busy = false; getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
				progress.setVisibility(View.GONE); progressText.setVisibility(View.GONE);
				lastCheck = null; musicBtn.setText("받을 곡 확인");
				musicInfo.removeAllViews();
				if (fe != null) note(musicInfo, fe, Ui.BAD);
				note(musicInfo, fn + "개를 받았어요" + (fn > 0 ? ". Poweramp에 새 곡을 읽으라고 알렸어요." : "."), fe == null ? Ui.GOOD : Ui.MUTED);
				if (fe == null && !stopFetch) checkMusic();
			});
		});
	}

	/** Songs on the phone that the PC list does not have. Ones that look like an old copy of a song now kept elsewhere start ticked. */
	void showExtras(List<Music.Extra> extras) {
		extrasBox.removeAllViews();
		if (extras.isEmpty()) return;
		View line = new View(this); line.setBackgroundColor(Ui.LINE);
		extrasBox.addView(line, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 1));
		int moved = 0; for (Music.Extra e : extras) if (e.moved) moved++;
		TextView h = u.text("PC 목록에 없는 폰 음악 " + extras.size() + "곡", 15, Ui.INK, true);
		extrasBox.addView(h, u.wide(12));
		extrasBox.addView(u.text(moved > 0 ? "체크된 " + moved + "곡은 PC 목록의 다른 위치에 같은 곡이 있어서, 예전에 넣은 사본으로 보여요. 지울 곡만 체크해 주세요."
			: "PC에서 「폰에 넣기」로 고르지 않은 곡이에요. 지우고 싶은 곡만 체크해 주세요.", 13, Ui.MUTED, false), u.wide(4));
		List<CheckBox> boxes = new ArrayList<>();
		LinearLayout list = u.col();
		int shown = 0;
		for (Music.Extra e : extras) {
			CheckBox cb = new CheckBox(this);
			cb.setText(e.rel); cb.setTextColor(Ui.INK); cb.setTextSize(13);
			cb.setButtonTintList(ColorStateList.valueOf(Ui.ACC));
			cb.setChecked(e.moved); cb.setTag(e);
			boxes.add(cb); list.addView(cb);
			if (++shown >= 400) break;
		}
		extrasBox.addView(list, u.wide(6));
		LinearLayout row = u.row();
		TextView all = u.chip("모두 체크", false), none = u.chip("모두 해제", false);
		all.setOnClickListener(v -> { for (CheckBox b : boxes) b.setChecked(true); });
		none.setOnClickListener(v -> { for (CheckBox b : boxes) b.setChecked(false); });
		row.addView(all); LinearLayout.LayoutParams g = new LinearLayout.LayoutParams(-2, -2); g.leftMargin = u.dp(8); row.addView(none, g);
		extrasBox.addView(row, u.wide(8));
		TextView del = u.button("체크한 곡 지우기", false);
		del.setTextColor(Ui.BAD);
		del.setOnClickListener(v -> {
			List<Music.Extra> pick = new ArrayList<>();
			for (CheckBox b : boxes) if (b.isChecked()) pick.add((Music.Extra) b.getTag());
			if (pick.isEmpty()) { toast("체크한 곡이 없어요"); return; }
			new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
				.setTitle(pick.size() + "곡을 폰에서 지울까요?")
				.setMessage("폰의 Music 폴더에서 파일이 지워져요. 되돌릴 수 없어요. PC의 파일은 그대로예요.")
				.setPositiveButton("지우기", (d, w) -> run(() -> {
					int n = new Music(this, net()).delete(pick);
					Pa.rescan(this);
					ui.post(() -> { toast(n + "곡을 지웠어요"); checkMusic(); });
				}))
				.setNegativeButton("취소", null).show();
		});
		extrasBox.addView(del, u.wide(10));
	}

	static String size(long n) {
		if (n >= 1073741824L) return String.format(Locale.KOREA, "%.2f GB", n / 1073741824.0);
		if (n >= 1048576L) return String.format(Locale.KOREA, "%.1f MB", n / 1048576.0);
		return Math.max(1, n / 1024) + " KB";
	}

	// ---------- settings ----------
	LinearLayout settingsCard() {
		LinearLayout c = u.card();
		c.addView(u.kicker("설정"));
		pcLine = u.text("", 13.5f, Ui.MUTED, false);
		LinearLayout r = u.row();
		TextView change = u.chip("PC 연결 바꾸기", false);
		change.setOnClickListener(v -> { hostField.setText(prefs.getString("host", "")); codeField.setText(prefs.getString("code", "")); connectCard.setVisibility(View.VISIBLE); });
		r.addView(change);
		c.addView(r, u.wide(8));

		Switch wifi = new Switch(this);
		wifi.setText("와이파이에서만 음악 받기"); wifi.setTextColor(Ui.INK); wifi.setTextSize(14.5f);
		wifi.setChecked(prefs.getBoolean("wifiOnly", true));
		wifi.setThumbTintList(ColorStateList.valueOf(Ui.ACC)); wifi.setTrackTintList(ColorStateList.valueOf(Ui.LINE));
		wifi.setOnCheckedChangeListener((b, on) -> prefs.edit().putBoolean("wifiOnly", on).apply());
		c.addView(wifi, u.wide(14));

		LinearLayout r2 = u.row();
		TextView perm = u.chip("Poweramp 접근 다시 요청", false);
		perm.setOnClickListener(v -> { Pa.askPermission(this); try { Pa.askPermissionScreen(this); } catch (Exception ignored) {} toast("Poweramp에 뜨는 창에서 허용을 눌러 주세요"); });
		r2.addView(perm);
		c.addView(r2, u.wide(12));

		LinearLayout r3 = u.row();
		TextView upd = u.chip("업데이트 확인", false);
		upd.setOnClickListener(v -> checkUpdate(true));
		TextView tools = u.chip("시험 도구", false);
		tools.setOnClickListener(v -> startActivity(new Intent(this, ToolsActivity.class)));
		r3.addView(upd); LinearLayout.LayoutParams g = new LinearLayout.LayoutParams(-2, -2); g.leftMargin = u.dp(8); r3.addView(tools, g);
		c.addView(r3, u.wide(8));

		TextView ver = u.text("버전 " + Updater.currentVersion(this), 12, Ui.DIM, false);
		c.addView(ver, u.wide(14));
		return c;
	}

	// ---------- in-app update ----------
	void checkUpdate(boolean loud) {
		if (updating) return;
		bg.execute(() -> {
			try {
				Updater.Release r = Updater.check(this);
				ui.post(() -> {
					newer = r;
					if (r != null) { updateBtn.setText("새 버전 " + r.number + "이 있어요 · 눌러서 업데이트"); updateBtn.setVisibility(View.VISIBLE); }
					else { updateBtn.setVisibility(View.GONE); if (loud) toast("지금이 최신 버전이에요"); }
				});
			} catch (Exception e) { if (loud) ui.post(() -> toast("업데이트 확인 실패: " + e.getMessage())); }
		});
	}

	void startUpdate() {
		Updater.Release r = newer;
		if (r == null || updating) return;
		if (!Updater.mayInstall(this)) { toast("「이 출처 허용」을 켠 뒤 돌아와서 다시 눌러 주세요"); return; }
		updating = true; updateBtn.setText("받는 중…");
		bg.execute(() -> {
			try {
				Updater.install(this, r, (done, total) -> ui.post(() ->
					updateBtn.setText(total > 0 ? "받는 중… " + (done * 100 / total) + "%" : "받는 중… " + (done / 1024) + "KB")));
				ui.post(() -> updateBtn.setText("설치 화면에서 「업데이트」를 눌러 주세요"));
			} catch (Exception e) {
				ui.post(() -> updateBtn.setText("업데이트 실패 · 눌러서 다시 시도"));
			} finally { updating = false; }
		});
	}
}
