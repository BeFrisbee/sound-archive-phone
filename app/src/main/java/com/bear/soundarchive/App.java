package com.bear.soundarchive;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.security.MessageDigest;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Small things every part of the app shares: settings, the PC connection, a worker pool, files. */
final class App {
	static final ExecutorService IO = Executors.newFixedThreadPool(4);
	static final ExecutorService REMOTE = Executors.newSingleThreadExecutor();   // the PC's player: one command after another, never behind a download
	static final ExecutorService NET = Executors.newFixedThreadPool(6);   // covers and lyrics for the screen

	static SharedPreferences prefs(Context c) { return c.getSharedPreferences("sa", Context.MODE_PRIVATE); }
	static boolean configured(Context c) { SharedPreferences p = prefs(c); return !p.getString("host", "").isEmpty() && !p.getString("code", "").isEmpty(); }
	static Net net(Context c) { SharedPreferences p = prefs(c); return new Net(p.getString("host", ""), p.getString("code", "")); }

	/** Where a song with this library key lives on the phone (the same folders as on the PC). */
	static File music(String key) { return Box.is(key) ? Box.file(key) : new File(Music.root(), key); }

	static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date()); }

	static boolean metered(Context c) {
		ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
		return cm == null || cm.isActiveNetworkMetered();
	}

	static String hash(String s) {
		try {
			byte[] d = MessageDigest.getInstance("SHA-1").digest(s.getBytes("UTF-8"));
			StringBuilder b = new StringBuilder(); for (int k = 0; k < 12; k++) b.append(String.format("%02x", d[k]));
			return b.toString();
		} catch (Exception e) { return Integer.toHexString(s.hashCode()); }
	}

	static byte[] readAll(InputStream in) throws Exception {
		try (InputStream i = in) {
			ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[32768]; int k;
			while ((k = i.read(buf)) > 0) b.write(buf, 0, k);
			return b.toByteArray();
		}
	}
	static byte[] readFile(File f) throws Exception { return readAll(new FileInputStream(f)); }

	/** Writes to a temporary file first, so a crash never leaves half a file. */
	static void writeFile(File f, byte[] data) throws Exception {
		File dir = f.getParentFile(); if (dir != null && !dir.exists()) dir.mkdirs();
		File tmp = new File(f.getPath() + "." + Thread.currentThread().getId() + ".tmp");   // two may write the same file at once
		try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(data); }
		if (!tmp.renameTo(f)) { f.delete(); if (!tmp.renameTo(f)) throw new Exception("파일을 저장하지 못했어요"); }
	}

	/** The cached cover of an album (the token changes when the album's cover file changes on the PC). */
	static File cover(Context c, String albumKey, String token) { return new File(new File(c.getFilesDir(), "covers"), hash(albumKey + "|" + token) + ".jpg"); }
}
