package com.bear.soundarchive;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * In-app updates: GitHub builds an APK for every change and attaches it to a release named build-N.
 * The app compares N with its own version number and, when newer, downloads the APK into the system installer.
 */
final class Updater {

	static final String LATEST = "https://api.github.com/repos/BeFrisbee/sound-archive-phone/releases/latest";

	/** A newer build on GitHub, or null when this one is the newest. */
	static final class Release {
		int number; String apkUrl; long size; String notes;
	}

	private static int version;
	static int currentVersion(Activity a) {
		if (version > 0) return version;
		try {
			return version = (int) a.getPackageManager().getPackageInfo(a.getPackageName(), 0).getLongVersionCode();
		} catch (PackageManager.NameNotFoundException e) { return 0; }
	}

	/** Runs off the main thread. */
	static Release check(Activity a) throws Exception {
		JSONObject j = new JSONObject(get(LATEST));
		String tag = j.optString("tag_name", "");            // build-12
		String digits = tag.replaceAll("\\D", "");
		if (digits.isEmpty()) return null;
		int n = Integer.parseInt(digits);
		if (n <= currentVersion(a)) return null;
		JSONArray assets = j.getJSONArray("assets");
		for (int i = 0; i < assets.length(); i++) {
			JSONObject x = assets.getJSONObject(i);
			if (x.getString("name").endsWith(".apk")) {
				Release r = new Release();
				r.number = n; r.apkUrl = x.getString("browser_download_url"); r.size = x.optLong("size"); 
				try { r.notes = get("https://raw.githubusercontent.com/BeFrisbee/sound-archive-phone/build-" + n + "/app/src/main/assets/web/notes.json"); } catch (Exception e) { r.notes = "[]"; }   // the update works without them
				return r;
			}
		}
		return null;
	}

	/** Android asks once whether this app may install apps; until then, send the person to that switch. */
	static boolean mayInstall(Activity a) {
		if (a.getPackageManager().canRequestPackageInstalls()) return true;
		a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.getPackageName())));
		return false;
	}

	interface Progress { void at(long done, long total); }

	/** Runs off the main thread: streams the APK into an installer session; the system then shows its install screen. */
	static void install(Activity a, Release r, Progress p) throws Exception {
		PackageInstaller pi = a.getPackageManager().getPackageInstaller();
		PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
		params.setAppPackageName(a.getPackageName());
		int id = pi.createSession(params);
		try (PackageInstaller.Session s = pi.openSession(id)) {
			HttpURLConnection c = open(r.apkUrl);
			long total = c.getContentLengthLong() > 0 ? c.getContentLengthLong() : r.size;
			try (InputStream in = c.getInputStream(); OutputStream out = s.openWrite("update.apk", 0, total > 0 ? total : -1)) {
				byte[] buf = new byte[64 * 1024];
				long done = 0; int k;
				while ((k = in.read(buf)) > 0) { out.write(buf, 0, k); done += k; p.at(done, total); }
				s.fsync(out);
			}
			int flags = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
			PendingIntent done = PendingIntent.getBroadcast(a, id, new Intent(a, InstallResult.class), flags | PendingIntent.FLAG_UPDATE_CURRENT);
			s.commit(done.getIntentSender());
		} catch (Exception e) { try { pi.abandonSession(id); } catch (Exception ignored) {} throw e; }
	}

	static HttpURLConnection open(String url) throws Exception {
		// GitHub hands the file out through a redirect to another https host; follow it by hand
		for (int hop = 0; hop < 5; hop++) {
			HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
			c.setInstanceFollowRedirects(false);
			c.setConnectTimeout(15000); c.setReadTimeout(30000);
			c.setRequestProperty("User-Agent", "sound-archive-phone");
			c.setRequestProperty("Accept", url.contains("api.github.com") ? "application/vnd.github+json" : "application/octet-stream");
			int code = c.getResponseCode();
			if (code >= 300 && code < 400) { url = c.getHeaderField("Location"); c.disconnect(); continue; }
			if (code != 200) throw new Exception("서버 응답 " + code);
			return c;
		}
		throw new Exception("주소가 너무 여러 번 바뀌었어요");
	}

	static String get(String url) throws Exception {
		HttpURLConnection c = open(url);
		try (InputStream in = c.getInputStream()) {
			ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[8192]; int k;
			while ((k = in.read(buf)) > 0) b.write(buf, 0, k);
			return b.toString("UTF-8");
		}
	}
}
