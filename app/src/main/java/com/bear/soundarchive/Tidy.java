package com.bear.soundarchive;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Songs that were on the phone before the app, moved into the same folders and names as on the PC.
 * Files are only ever renamed: nothing is overwritten, and every move is written down first so that all of them can be undone.
 */
final class Tidy {
	static final Pattern COVER = Pattern.compile("(?i)^(cover|folder|front|album|jacket)\\.(jpe?g|png|webp)$");
	interface Progress { void at(int done, int total); }

	final File store, music, journal; final List<File> from = new ArrayList<>();
	/** store = the phone's shared storage, music = the app's folder, sources = the folders to look through (from the storage), journal = where the moves are written down. */
	Tidy(File store, File music, List<String> sources, File journal) { this.store = store; this.music = music; this.journal = journal; for (String s : sources) from.add(new File(store, s)); }

	/** Songs in the chosen folders, each once even when one folder is inside another. */
	List<File> songs() {
		List<File> out = new ArrayList<>(); Set<String> seen = new java.util.HashSet<>(); for (File d : from) walk(d, out, 0);
		List<File> once = new ArrayList<>(); for (File f : out) if (seen.add(f.getPath())) once.add(f); return once;
	}
	private void walk(File dir, List<File> out, int depth) {
		File[] l = dir.listFiles(); if (l == null || depth > 12) return;
		for (File f : l) { if (f.isDirectory()) { if (!f.getName().startsWith(".")) walk(f, out, depth + 1); } else if (Music.AUDIO.matcher(f.getName()).matches()) out.add(f); }
	}
	String rel(File f) { return f.getPath().substring(store.getPath().length() + 1).replace(File.separatorChar, '/'); }

	private static boolean inside(File f, File dir) throws Exception { return f.getCanonicalPath().startsWith(dir.getCanonicalPath() + File.separator); }
	private File source(String p) throws Exception {
		File f = new File(store, p); if (!inside(f, store) || inside(f, new File(store, "Android"))) throw new Exception("옮길 수 없는 위치예요: " + p); return f;
	}
	private File song(String p) throws Exception { File f = source(p); if (!Music.AUDIO.matcher(f.getName()).matches()) throw new Exception("음악 파일이 아니에요: " + p); return f; }
	private File target(String k) throws Exception {
		File f = new File(music, k); if (!inside(f, music)) throw new Exception("옮길 수 없는 위치예요: " + k); return f;
	}
	/** The app's folder, the folders around it, and the phone's own folders (Download, Music, …) are never taken away. */
	private boolean stays(File d) { return d.equals(store) || store.equals(d.getParentFile()) || d.equals(music) || music.getPath().startsWith(d.getPath() + File.separator); }
	/** The app's folder was changed together with a move: undoing the move goes back to it too. */
	void notePlace(String old) throws Exception { try (FileOutputStream o = new FileOutputStream(journal, true)) { o.write((new JSONObject().put("place", old).toString() + "\n").getBytes("UTF-8")); } }

	private static String base(File f) { return f.getName().replaceAll("\\.[^.]+$", ""); }

	private void note(File from, File to, boolean song) throws Exception {
		try (FileOutputStream o = new FileOutputStream(journal, true)) {
			o.write((new JSONObject().put("f", rel(from)).put("t", rel(to)).put("s", song ? 1 : 0).toString() + "\n").getBytes("UTF-8")); o.getFD().sync();
		}
	}
	/** Renames, writing it down first. Never onto another file. */
	private boolean rename(File from, File to, boolean song) throws Exception {
		if (from.getPath().equals(to.getPath())) return true;
		boolean same = from.getPath().equalsIgnoreCase(to.getPath());   // only big and small letters differ: the phone's storage sees one file
		if (!from.isFile() || to.exists() && !same) return false;
		File dir = to.getParentFile(); if (!dir.isDirectory() && !dir.mkdirs()) return false;
		note(from, to, song);
		if (!same) return from.renameTo(to);
		File mid = new File(to.getPath() + ".sa-move"); return !mid.exists() && from.renameTo(mid) && mid.renameTo(to);
	}

	/** moves: [{f: where it is (from the shared storage), t: the song's key in the library}] */
	JSONObject move(JSONArray moves, Progress p) throws Exception {
		int n = 0; JSONArray skipped = new JSONArray(); Map<File, Set<File>> went = new LinkedHashMap<>();
		for (int k = 0; k < moves.length(); k++) {
			JSONObject m = moves.getJSONObject(k); String fp = m.getString("f"); boolean ok = false;
			try {
				File f = song(fp), t = target(m.getString("t")); File lrc = new File(f.getParentFile(), base(f) + ".lrc");
				ok = rename(f, t, true);
				if (ok) {
					n++; if (lrc.isFile()) rename(lrc, new File(t.getParentFile(), base(t) + ".lrc"), false);
					Set<File> s = went.get(f.getParentFile()); if (s == null) went.put(f.getParentFile(), s = new LinkedHashSet<>()); s.add(t.getParentFile());
				}
			} catch (Exception ignored) {}
			if (!ok) skipped.put(fp);
			p.at(k + 1, moves.length());
		}
		// a cover picture left behind goes along when all the songs beside it went to one folder
		for (Map.Entry<File, Set<File>> e : went.entrySet()) {
			File d = e.getKey(); if (e.getValue().size() != 1 || stays(d) || !d.isDirectory()) continue;
			File to = e.getValue().iterator().next(); if (to.equals(d)) continue;
			File[] left = d.listFiles(); if (left == null) continue; boolean songsLeft = false;
			for (File x : left) if (x.isDirectory() || Music.AUDIO.matcher(x.getName()).matches()) songsLeft = true;
			if (!songsLeft) for (File x : left) if (COVER.matcher(x.getName()).matches()) try { rename(x, new File(to, x.getName()), false); } catch (Exception ignored) {}
		}
		return new JSONObject().put("moved", n).put("skipped", skipped).put("empty", empty());
	}

	List<JSONObject> notes() {
		List<JSONObject> out = new ArrayList<>(); if (!journal.isFile()) return out;
		try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(journal), "UTF-8"))) { String l; while ((l = r.readLine()) != null) try { out.add(new JSONObject(l)); } catch (Exception ignored) {} } catch (Exception ignored) {}
		return out;
	}
	/** How many songs can still be put back. */
	int undoable() {
		int n = 0; for (JSONObject o : notes()) if (o.optInt("s") == 1 && new File(store, o.optString("t")).isFile()) n++; return n;
	}
	/** Puts everything back, the last move first. What is no longer there, or whose old place is taken, is left alone. */
	JSONObject undo(Progress p) throws Exception {
		List<JSONObject> l = notes(); int n = 0, left = 0; String place = null; Set<File> dirs = new LinkedHashSet<>();
		for (int k = l.size() - 1; k >= 0; k--) {
			JSONObject o = l.get(k); if (!o.optString("place").isEmpty()) { place = o.optString("place"); continue; }
			File from = new File(store, o.getString("t")), to = new File(store, o.getString("f")); boolean song = o.optInt("s") == 1, same = from.getPath().equalsIgnoreCase(to.getPath());
			boolean ok = false;
			if (from.isFile() && (same || !to.exists())) {
				to.getParentFile().mkdirs();
				if (same) { File mid = new File(to.getPath() + ".sa-move"); ok = from.renameTo(mid) && mid.renameTo(to); } else ok = from.renameTo(to);
				if (ok) dirs.add(from.getParentFile());
			}
			if (song) { if (ok) n++; else left++; }
			p.at(l.size() - k, l.size());
		}
		for (File d : dirs) prune(d);
		journal.delete();
		JSONObject r = new JSONObject().put("back", n).put("left", left); if (place != null) r.put("place", place); return r;
	}
	private void prune(File d) {
		while (d != null && !stays(d)) { String[] x = d.list(); if (x == null || x.length > 0 || !d.delete()) return; d = d.getParentFile(); }
	}

	/** Folders the moved songs left empty (nothing in them, or only other empty folders). */
	JSONArray empty() {
		Set<String> out = new LinkedHashSet<>();
		for (JSONObject o : notes()) {
			if (o.optString("f").isEmpty()) continue;
			File d = new File(store, o.optString("f")).getParentFile(); File top = null;
			while (d != null && !stays(d) && d.isDirectory() && hollow(d)) { top = d; d = d.getParentFile(); }
			if (top != null) out.add(rel(top));
		}
		JSONArray a = new JSONArray(); for (String x : out) a.put(x); return a;
	}
	private boolean hollow(File d) { File[] l = d.listFiles(); if (l == null) return false; for (File x : l) if (!x.isDirectory() || !hollow(x)) return false; return true; }
	int removeEmpty(JSONArray dirs) throws Exception {
		int n = 0; for (int k = 0; k < dirs.length(); k++) { File d = source(dirs.getString(k)); if (d.isDirectory() && hollow(d) && drop(d)) n++; } return n;
	}
	private boolean drop(File d) { File[] l = d.listFiles(); if (l != null) for (File x : l) if (!x.isDirectory() || !drop(x)) return false; return d.delete(); }

	/** Deletes copies the user picked; only while the song is really in its proper place. */
	int deleteCopies(JSONArray list) throws Exception {
		int n = 0;
		for (int k = 0; k < list.length(); k++) {
			JSONObject o = list.getJSONObject(k); File f = song(o.getString("f")), t = target(o.getString("t"));
			if (!f.isFile() || !t.isFile() || t.length() == 0 || f.getCanonicalPath().equalsIgnoreCase(t.getCanonicalPath())) continue;
			File lrc = new File(f.getParentFile(), base(f) + ".lrc");
			if (f.delete()) { n++; if (lrc.isFile()) lrc.delete(); prune(f.getParentFile()); }
		}
		return n;
	}

	static String ext(String s) { int i = s.lastIndexOf('.'); return i < 0 ? "" : s.substring(i + 1).toLowerCase(Locale.ROOT); }
}
