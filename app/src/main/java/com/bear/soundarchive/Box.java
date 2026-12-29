package com.bear.soundarchive;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** 서랍: the PC's folder Music\\_서랍, kept apart from the library. What is fetched from it lives in the app's own storage, where no other app looks. */
final class Box {
	static final String NAME = "_서랍", PRE = NAME + "/";
	static volatile File home;   // set when the app starts (Main)

	static boolean is(String key) { return key != null && key.startsWith(PRE); }
	/** Never outside its folder, whatever the name says. */
	static File file(String key) {
		String r = key.substring(PRE.length()); for (String p : r.split("/")) if (p.equals("..")) return new File(home, "-");
		return new File(home, r);
	}
	static JSONArray local() { JSONArray out = new JSONArray(); walk(home, "", out, 0); return out; }
	private static void walk(File dir, String rel, JSONArray out, int depth) {
		File[] l = dir == null ? null : dir.listFiles(); if (l == null || depth > 16) return;
		for (File f : l) {
			String r = rel.isEmpty() ? f.getName() : rel + "/" + f.getName();
			if (f.isDirectory()) walk(f, r, out, depth + 1);
			else if (!f.getName().endsWith(".sa-part")) try { out.put(new JSONObject().put("p", r).put("s", f.length())); } catch (Exception ignored) {}
		}
	}
	/** Takes files off the phone, and the folders that are empty afterwards. */
	static int delete(JSONArray rels) throws Exception {
		int n = 0;
		for (int k = 0; k < rels.length(); k++) {
			File f = file(PRE + rels.getString(k)); if (f.isFile() && f.delete()) n++;
			for (File d = f.getParentFile(); d != null && !d.equals(home) && d.getPath().startsWith(home.getPath()); d = d.getParentFile()) { String[] l = d.list(); if (l == null || l.length > 0 || !d.delete()) break; }
		}
		return n;
	}
	/** What is not here yet, or here in another version. */
	static List<Music.Item> need(JSONArray files) throws Exception {
		List<Music.Item> get = new ArrayList<>();
		for (int k = 0; k < files.length(); k++) {
			JSONObject f = files.getJSONObject(k); Music.Item it = new Music.Item(); it.rel = PRE + f.getString("p"); it.size = f.getLong("s"); it.mtime = f.getLong("m"); it.dst = file(it.rel);
			if (!it.dst.isFile() || it.dst.length() != it.size) get.add(it);
		}
		return get;
	}
	static String type(String p) {
		String x = p.toLowerCase(Locale.ROOT);
		return x.endsWith(".png") ? "image/png" : x.endsWith(".webp") ? "image/webp" : x.endsWith(".gif") ? "image/gif" : x.endsWith(".bmp") ? "image/bmp" : x.endsWith(".avif") ? "image/avif" : "image/jpeg";
	}
}
