package com.bear.soundarchive;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

/** The phone's folders, for choosing where the music is. Paths are from the shared storage ("Music/Albums"). */
final class Folders {
	private static final Pattern OTHER = Pattern.compile("(?i).+\\.(jpe?g|png|gif|webp|heic|mp4|mkv|mov|pdf|zip|txt|lrc|json|apk|html?|docx?|xlsx?|hwp|cue|log|m3u8?|nomedia)$");
	static boolean hidden(String rel, String name) { return name.startsWith(".") || rel.isEmpty() && name.equalsIgnoreCase("Android"); }

	/** How many songs each folder holds, with everything inside it. Known kinds of files are told by name, which is much quicker. */
	static Map<String, Integer> count(File store) { Map<String, Integer> m = new HashMap<>(); walk(store, "", m, 0); return m; }
	private static int walk(File dir, String rel, Map<String, Integer> m, int depth) {
		String[] l = dir.list(); if (l == null || depth > 12) return 0; int n = 0;
		for (String s : l) {
			if (hidden(rel, s) || OTHER.matcher(s).matches()) continue;
			boolean song = Music.AUDIO.matcher(s).matches(); File f = new File(dir, s);
			if (f.isDirectory()) n += walk(f, rel.isEmpty() ? s : rel + "/" + s, m, depth + 1); else if (song) n++;
		}
		m.put(rel, n); return n;
	}

	/** [[name, songs, folders inside, folders with songs inside], …] by name */
	static JSONArray list(File store, String rel, Map<String, Integer> songs) throws Exception {
		File d = rel.isEmpty() ? store : new File(store, rel); check(store, d); String[] l = d.list(); JSONArray out = new JSONArray(); if (l == null) return out;
		Arrays.sort(l, String.CASE_INSENSITIVE_ORDER);
		for (String s : l) {
			if (hidden(rel, s) || OTHER.matcher(s).matches()) continue; File f = new File(d, s); if (!f.isDirectory()) continue;
			String r = rel.isEmpty() ? s : rel + "/" + s; Integer n = songs.get(r); int in = 0, with = 0; String[] x = f.list();
			if (x != null) for (String y : x) if (!hidden(r, y) && !OTHER.matcher(y).matches() && new File(f, y).isDirectory()) { in++; Integer c = songs.get(r + "/" + y); if (c != null && c > 0) with++; }
			out.put(new JSONArray().put(s).put(n == null ? 0 : n).put(in).put(with));
		}
		return out;
	}
	private static void check(File store, File f) throws Exception {
		String a = store.getCanonicalPath(), b = f.getCanonicalPath();
		if (!b.equals(a) && !b.startsWith(a + File.separator)) throw new Exception("쓸 수 없는 폴더예요");
	}
	/** A new folder; answers its path. One that is there already is simply used. */
	static String make(File store, String rel, String name) throws Exception {
		name = name.trim();
		if (name.isEmpty() || name.length() > 80 || name.startsWith(".") || name.endsWith(".") || name.matches(".*[\\\\/:*?\"<>|].*")) throw new Exception("폴더 이름에 쓸 수 없는 글자가 있어요");
		String r = rel.isEmpty() ? name : rel + "/" + name; usable(store, r); return r;
	}
	/** Makes sure the app can keep its music there. */
	static String usable(File store, String rel) throws Exception {
		File f = new File(store, rel); check(store, f);
		if (rel.isEmpty() || rel.equalsIgnoreCase("Android") || rel.toLowerCase(java.util.Locale.ROOT).startsWith("android/")) throw new Exception("쓸 수 없는 폴더예요");
		if (!f.isDirectory() && !f.mkdirs()) throw new Exception("폴더를 만들지 못했어요"); return rel;
	}
}
