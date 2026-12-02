package com.bear.soundarchive;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Test build: checks, one step at a time, what this app may read from and write to Poweramp.
 * Every step writes what happened to the log on screen; "결과 복사" copies the log so it can be pasted into the chat.
 */
public class MainActivity extends Activity {

	// Poweramp API names (from github.com/maxmpz/powerampapi, PowerampAPI.java / TableDefs.kt)
	static final String PA = "com.maxmpz.audioplayer";
	static final String PA_RECEIVER = "com.maxmpz.audioplayer.player.PowerampAPIReceiver";
	static final String PA_ACTIVITY = "com.maxmpz.audioplayer.PowerampAPIActivity";
	static final String ACTION_ASK_FOR_DATA_PERMISSION = "com.maxmpz.audioplayer.ACTION_ASK_FOR_DATA_PERMISSION";
	static final String ACTION_RELOAD_DATA = "com.maxmpz.audioplayer.ACTION_RELOAD_DATA";
	static final String ACTION_TRACK_CHANGED = "com.maxmpz.audioplayer.TRACK_CHANGED";
	static final String EXTRA_PACKAGE = "pak";
	static final String EXTRA_TABLE = "table";
	static final Uri ROOT = Uri.parse("content://com.maxmpz.audioplayer.data");
	static final Uri FILES = ROOT.buildUpon().appendEncodedPath("files").build();
	static final Uri PLAYLISTS = ROOT.buildUpon().appendEncodedPath("playlists").build();

	// the song the write tests change: 틈새빛 / 04. 실바람
	static final String TEST_FOLDER = "틈새빛";
	static final String TEST_FILE = "04. 실바람.flac";

	final ExecutorService bg = Executors.newSingleThreadExecutor();
	final Handler ui = new Handler(Looper.getMainLooper());
	TextView log;
	Button update;
	Updater.Release newer;
	boolean updating;
	ScrollView scroll;
	final StringBuilder text = new StringBuilder();

	@Override
	protected void onCreate(Bundle saved) {
		super.onCreate(saved);
		int pad = dp(16);
		LinearLayout root = new LinearLayout(this);
		root.setOrientation(LinearLayout.VERTICAL);
		root.setPadding(pad, pad, pad, pad);
		root.setBackgroundColor(Color.rgb(15, 18, 25));

		TextView title = new TextView(this);
		title.setText("사운드 아카이브 폰 도우미 · 시험판 " + Updater.currentVersion(this));
		title.setTextColor(Color.rgb(238, 241, 247));
		title.setTextSize(20);
		title.setTypeface(Typeface.DEFAULT_BOLD);
		root.addView(title);

		TextView hint = new TextView(this);
		hint.setText("Poweramp를 한 번 켜 둔 상태에서 위에서부터 차례로 눌러 주세요. 끝나면 「결과 복사」를 눌러 채팅에 붙여 넣어 주세요.");
		hint.setTextColor(Color.rgb(154, 162, 179));
		hint.setTextSize(13);
		hint.setPadding(0, dp(6), 0, dp(10));
		root.addView(hint);

		// update banner: hidden until GitHub has a newer build
		update = new Button(this);
		update.setAllCaps(false);
		update.setTextColor(Color.rgb(16, 20, 42));
		update.setBackgroundColor(Color.rgb(159, 180, 255));
		update.setVisibility(View.GONE);
		update.setOnClickListener(v -> startUpdate());
		LinearLayout.LayoutParams ulp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
		ulp.bottomMargin = dp(10);
		root.addView(update, ulp);

		addButton(root, "1. Poweramp 접근 허용 요청", v -> askPermission());
		addButton(root, "2. 곡 기록 읽기", v -> run(this::readTest));
		addButton(root, "3. 별점 쓰기 시험 (실바람 → ★2)", v -> run(this::ratingTest));
		addButton(root, "4. 재생 횟수 쓰기 시험 (실바람 +10)", v -> run(this::playCountTest));
		addButton(root, "5. 재생목록 만들기 시험", v -> run(this::playlistTest));
		addButton(root, "6. 지금 곡 정보 읽기", v -> run(this::currentTrackTest));
		addButton(root, "결과 복사", v -> copyLog());
		addButton(root, "업데이트 확인", v -> checkUpdate(true));

		scroll = new ScrollView(this);
		log = new TextView(this);
		log.setTextColor(Color.rgb(201, 206, 218));
		log.setTextSize(12);
		log.setTypeface(Typeface.MONOSPACE);
		log.setTextIsSelectable(true);
		log.setPadding(0, dp(10), 0, 0);
		scroll.addView(log);
		root.addView(scroll, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
		setContentView(root);

		say("기기: " + Build.MANUFACTURER + " " + Build.MODEL + " / Android " + Build.VERSION.RELEASE);
		say("Poweramp 설치: " + (isPowerampInstalled() ? "예" : "아니요"));
	}

	@Override
	protected void onResume() {
		super.onResume();
		checkUpdate(false);
	}

	// ---------- in-app update ----------
	void checkUpdate(boolean loud) {
		if (updating) return;
		bg.execute(() -> {
			try {
				Updater.Release r = Updater.check(this);
				ui.post(() -> {
					newer = r;
					if (r != null) {
						update.setText("새 버전 " + r.number + "이 있어요 · 눌러서 업데이트");
						update.setVisibility(View.VISIBLE);
					} else {
						update.setVisibility(View.GONE);
						if (loud) Toast.makeText(this, "지금이 최신 버전이에요", Toast.LENGTH_SHORT).show();
					}
				});
			} catch (Exception e) {
				if (loud) say("업데이트 확인 실패: " + e.getMessage());
			}
		});
	}

	void startUpdate() {
		Updater.Release r = newer;
		if (r == null || updating) return;
		if (!Updater.mayInstall(this)) {
			Toast.makeText(this, "「이 출처 허용」을 켠 뒤 돌아와서 다시 눌러 주세요", Toast.LENGTH_LONG).show();
			return;
		}
		updating = true;
		update.setText("받는 중…");
		bg.execute(() -> {
			try {
				Updater.install(this, r, (done, total) -> ui.post(() ->
					update.setText(total > 0 ? "받는 중… " + (done * 100 / total) + "%" : "받는 중… " + (done / 1024) + "KB")));
				ui.post(() -> update.setText("설치 화면에서 「업데이트」를 눌러 주세요"));
			} catch (Exception e) {
				ui.post(() -> update.setText("업데이트 실패 · 눌러서 다시 시도"));
				say("업데이트 실패: " + e.getMessage());
			} finally {
				updating = false;
			}
		});
	}

	int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

	void addButton(LinearLayout root, String label, View.OnClickListener l) {
		Button b = new Button(this);
		b.setText(label);
		b.setAllCaps(false);
		b.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
		b.setOnClickListener(l);
		root.addView(b, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
	}

	void run(Runnable r) {
		bg.execute(() -> {
			try { r.run(); }
			catch (Throwable t) { say("실패: " + t.getClass().getSimpleName() + ": " + t.getMessage()); }
		});
	}

	void say(String s) {
		String line = new SimpleDateFormat("HH:mm:ss", Locale.KOREA).format(new Date()) + "  " + s + "\n";
		ui.post(() -> {
			text.append(line);
			log.setText(text);
			scroll.post(() -> scroll.fullScroll(View.FOCUS_DOWN));
		});
	}

	void copyLog() {
		ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
		cm.setPrimaryClip(ClipData.newPlainText("결과", text.toString()));
		Toast.makeText(this, "결과를 복사했어요", Toast.LENGTH_SHORT).show();
	}

	boolean isPowerampInstalled() {
		try { getPackageManager().getPackageInfo(PA, 0); return true; }
		catch (Exception e) { return false; }
	}

	// ---------- 1. permission ----------
	void askPermission() {
		Intent i = new Intent(ACTION_ASK_FOR_DATA_PERMISSION);
		i.setPackage(PA);
		i.putExtra(EXTRA_PACKAGE, getPackageName());
		i.setComponent(new ComponentName(PA, PA_RECEIVER));
		sendBroadcast(i);
		say("접근 허용 요청을 보냈어요. Poweramp에 허용 창이 뜨면 허용을 눌러 주세요.");
		// some builds show the dialog only through the API activity
		ui.postDelayed(() -> {
			try {
				Intent a = new Intent(ACTION_ASK_FOR_DATA_PERMISSION);
				a.putExtra(EXTRA_PACKAGE, getPackageName());
				a.setComponent(new ComponentName(PA, PA_ACTIVITY));
				startActivity(a);
				say("허용 창을 한 번 더 열어 봤어요.");
			} catch (Exception e) {
				say("두 번째 방법은 쓸 수 없어요: " + e.getMessage());
			}
		}, 1500);
	}

	// ---------- 2. read ----------
	static final String[] COLS = {
		"folder_files._id", "folder_files.name", "folders.path", "rating",
		"folder_files.played_times", "folder_files.total_played_times", "folder_files.played_at"
	};

	void readTest() {
		ContentResolver cr = getContentResolver();
		try (Cursor c = cr.query(FILES, COLS, null, null, null)) {
			if (c == null) { say("읽기 실패: 결과가 비어 있어요(접근 허용 전일 수 있어요)."); return; }
			int all = c.getCount(), rated = 0, played = 0, shown = 0;
			StringBuilder samples = new StringBuilder();
			while (c.moveToNext()) {
				int r = c.getInt(3), pt = c.getInt(4);
				if (r > 0) rated++;
				if (pt > 0) played++;
				if ((r > 0 || pt > 0) && shown < 6) {
					shown++;
					samples.append("   · ").append(c.getString(2)).append(c.getString(1))
						.append("  별점 ").append(r).append("  재생 ").append(pt).append("/").append(c.getInt(5)).append('\n');
				}
			}
			say("곡 기록 읽기 성공: 전체 " + all + "곡 · 별점 있는 곡 " + rated + " · 들은 곡 " + played);
			if (samples.length() > 0) say("예시:\n" + samples);
		} catch (SecurityException e) {
			say("읽기 거부됨: 접근 허용이 아직 안 됐어요. (" + e.getMessage() + ")");
		}
	}

	long findTestSong() {
		try (Cursor c = getContentResolver().query(FILES, COLS, "folder_files.name=?", new String[]{TEST_FILE}, null)) {
			if (c == null) return -1;
			while (c.moveToNext()) {
				String path = c.getString(2);
				if (path != null && path.contains(TEST_FOLDER)) {
					say("시험 곡: " + path + c.getString(1) + " (번호 " + c.getLong(0) + ") 지금 별점 " + c.getInt(3)
						+ " · 재생 " + c.getInt(4) + "/" + c.getInt(5));
					return c.getLong(0);
				}
			}
		}
		say("시험 곡(" + TEST_FOLDER + " / " + TEST_FILE + ")을 찾지 못했어요.");
		return -1;
	}

	void showSong(long id, String label) {
		try (Cursor c = getContentResolver().query(ContentUris(id), COLS, null, null, null)) {
			if (c != null && c.moveToFirst())
				say(label + ": 별점 " + c.getInt(3) + " · 재생 " + c.getInt(4) + "/" + c.getInt(5));
		}
	}

	Uri ContentUris(long id) { return FILES.buildUpon().appendEncodedPath(String.valueOf(id)).build(); }

	void reload(String table) {
		Intent i = new Intent(ACTION_RELOAD_DATA);
		i.setPackage(PA);
		i.putExtra(EXTRA_PACKAGE, getPackageName());
		i.putExtra(EXTRA_TABLE, table);
		i.setComponent(new ComponentName(PA, PA_RECEIVER));
		sendBroadcast(i);
	}

	// ---------- 3. rating ----------
	void ratingTest() {
		long id = findTestSong();
		if (id < 0) return;
		ContentValues v = new ContentValues();
		v.put("rating", 2);
		int n = getContentResolver().update(ContentUris(id), v, null, null);
		say("별점 쓰기 결과: 바뀐 줄 " + n);
		reload("folder_files");
		showSong(id, "다시 읽은 값");
		say("Poweramp에서 실바람이 ★2로 보이는지 확인해 주세요.");
	}

	// ---------- 4. play counts ----------
	void playCountTest() {
		long id = findTestSong();
		if (id < 0) return;
		int pt = 0, tp = 0;
		try (Cursor c = getContentResolver().query(ContentUris(id), COLS, null, null, null)) {
			if (c != null && c.moveToFirst()) { pt = c.getInt(4); tp = c.getInt(5); }
		}
		ContentValues v = new ContentValues();
		v.put("played_times", pt + 10);
		v.put("total_played_times", tp + 10);
		int n = getContentResolver().update(ContentUris(id), v, null, null);
		say("재생 횟수 쓰기 결과: 바뀐 줄 " + n);
		reload("folder_files");
		showSong(id, "다시 읽은 값");
		say("Poweramp에서 실바람의 재생 횟수가 10 늘었는지 확인해 주세요. (곡 정보 또는 '가장 많이 재생' 목록)");
	}

	// ---------- 5. playlist ----------
	void playlistTest() {
		ContentResolver cr = getContentResolver();
		ContentValues v = new ContentValues();
		v.put("playlist", "사운드 아카이브 시험");
		Uri pl = cr.insert(PLAYLISTS, v);
		if (pl == null) { say("재생목록 만들기 실패"); return; }
		say("재생목록 만듦: " + pl);
		Uri entries = pl.buildUpon().appendEncodedPath("files").build();
		int sort = 0;
		try (Cursor c = cr.query(FILES, COLS, "folders.path LIKE ?", new String[]{"%" + TEST_FOLDER + "%"}, "folder_files.name")) {
			while (c != null && c.moveToNext() && sort < 4) {
				ContentValues e = new ContentValues();
				e.put("folder_file_id", c.getLong(0));
				e.put("folder_path", c.getString(2));
				e.put("file_name", c.getString(1));
				e.put("sort", sort);
				Uri u = cr.insert(entries, e);
				say("  " + c.getString(1) + (u != null ? " 넣음" : " 실패"));
				if (u != null) sort++;
			}
		}
		reload("playlists");
		say("Poweramp 재생목록에 「사운드 아카이브 시험」이 " + sort + "곡으로 생겼는지 확인해 주세요.");
	}

	// ---------- 6. current track ----------
	void currentTrackTest() {
		Intent sticky = Build.VERSION.SDK_INT >= 33
			? registerReceiver(null, new IntentFilter(ACTION_TRACK_CHANGED), RECEIVER_EXPORTED)
			: registerReceiver(null, new IntentFilter(ACTION_TRACK_CHANGED));
		if (sticky == null) { say("지금 곡 정보가 없어요. Poweramp에서 곡을 하나 튼 뒤 다시 눌러 주세요."); return; }
		Bundle t = sticky.getBundleExtra("track");
		if (t == null) { say("곡 정보 묶음이 비어 있어요."); return; }
		StringBuilder sb = new StringBuilder("지금 곡 정보:\n");
		for (String k : t.keySet()) sb.append("   ").append(k).append(" = ").append(t.get(k)).append('\n');
		say(sb.toString());
	}
}
