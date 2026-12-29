package com.bear.soundarchive;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** 서랍: folders of the PC (Music\\_서랍 and those added there), kept apart from the library. What is fetched from them lives in the app's own storage,
 *  where no other app looks. Folders of the phone can be added too: they show under "폰:name" (a PC file can never have a colon in its name) and are only read. */
final class Box {
	static final String NAME = "_서랍", PRE = NAME + "/";
	static volatile File home;   // set when the app starts (Main)

	static boolean is(String key) { return key != null && key.startsWith(PRE); }
	/** Never outside its folder, whatever the name says. */
	static File file(String key) {
		String r = key.substring(PRE.length()); for (String p : r.split("/")) if (p.equals("..")) return new File(home, "-");
		if (r.startsWith(MINE)) { int i = r.indexOf('/'); File d = i < 0 ? null : dir(r.substring(MINE.length(), i)); return d == null ? new File(home, "-") : new File(d, r.substring(i + 1)); }
		return new File(home, r);
	}
	/* ---- covers from DLsite, found by the number of a work (RJ01234567) ---- */
	static final java.util.regex.Pattern CODE = java.util.regex.Pattern.compile("(?i)(?:^|[^A-Za-z])((?:RJ|BJ|VJ)(?:\\d{8}|\\d{6}))(?!\\d)");
	private static byte[] web(String url, String referer) throws Exception {
		java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection(); c.setConnectTimeout(12000); c.setReadTimeout(20000);
		c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36"); if (referer != null) c.setRequestProperty("Referer", referer);
		if (c.getResponseCode() != 200) throw new Exception("DLsite가 답하지 않았어요 (" + c.getResponseCode() + ")");
		return App.readAll(c.getInputStream());
	}
	static JSONObject work(String id, String json) throws Exception {
		JSONArray a; try { a = new JSONArray(json); } catch (Exception e) { throw new Exception("DLsite의 답을 읽지 못했어요. 사이트가 바뀌었을 수 있어요"); }
		JSONObject w = a.optJSONObject(0); if (w == null || w.optString("work_name").isEmpty()) throw new Exception(id + " 작품을 찾지 못했어요. 판매가 끝났거나 번호가 다를 수 있어요");
		String date = w.optString("regist_date"), u = w.optJSONObject("image_main") == null ? "" : w.optJSONObject("image_main").optString("url"); if (u.startsWith("//")) u = "https:" + u;
		if (!u.matches("https://([a-z0-9-]+\\.)*dlsite\\.(jp|com)/.*")) u = "";
		return new JSONObject().put("id", id).put("title", w.optString("work_name")).put("maker", w.optString("maker_name")).put("date", date.length() > 10 ? date.substring(0, 10) : date).put("url", u);
	}
	static JSONObject find(String text) throws Exception {
		java.util.regex.Matcher m = CODE.matcher(text); if (!m.find()) throw new Exception("작품 번호(RJ로 시작하는 번호)나 작품 주소를 넣어 주세요");
		String id = m.group(1).toUpperCase(Locale.ROOT); JSONObject o = work(id, new String(web("https://www.dlsite.com/maniax/api/=/product.json?workno=" + id, null), "UTF-8"));
		if (!o.getString("url").isEmpty()) o.put("img", android.util.Base64.encodeToString(web(o.getString("url"), "https://www.dlsite.com/"), android.util.Base64.NO_WRAP));
		return o;
	}
	/** Into the folder itself when it is the phone's own (an older cover.jpg is kept under another name), else beside the app's other files. */
	static void cover(Context c, String p, byte[] b) throws Exception {
		if (b.length < 100) throw new Exception("커버를 저장하지 못했어요");
		if (p.startsWith(MINE)) {
			File f = file(PRE + p + "/cover.jpg"), d = f.getParentFile(); if (d == null || !d.isDirectory()) throw new Exception("폴더를 찾지 못했어요");
			if (f.exists()) { File k = new File(d, "이전 커버.jpg"); for (int n = 2; k.exists(); n++) k = new File(d, "이전 커버 (" + n + ").jpg"); if (!f.renameTo(k)) throw new Exception("전에 있던 커버를 옮기지 못해서 그대로 두었어요"); }
			App.writeFile(f, b); return;
		}
		App.writeFile(coverFile(c, p), b); JSONObject o = covers(c).put(p, System.currentTimeMillis()); App.prefs(c).edit().putString("boxcovers", o.toString()).commit();
	}
	static File coverFile(Context c, String p) { return new File(new File(c.getFilesDir(), "boxcover"), App.hash(p) + ".jpg"); }
	static JSONObject covers(Context c) { try { return new JSONObject(App.prefs(c).getString("boxcovers", "{}")); } catch (Exception e) { return new JSONObject(); } }

	/* the phone's own folders: [name, path from the shared storage] */
	static final String MINE = "폰:";
	static volatile List<String[]> dirs = new ArrayList<>();
	static File store() { return android.os.Environment.getExternalStorageDirectory(); }
	static void load(Context c) {
		List<String[]> l = new ArrayList<>();
		try { JSONArray a = new JSONArray(App.prefs(c).getString("boxdirs", "[]")); for (int k = 0; k < a.length(); k++) l.add(new String[]{a.getJSONArray(k).getString(0), a.getJSONArray(k).getString(1)}); } catch (Exception ignored) {}
		dirs = l;
	}
	private static void keep(Context c, List<String[]> l) { JSONArray a = new JSONArray(); for (String[] d : l) a.put(new JSONArray().put(d[0]).put(d[1])); App.prefs(c).edit().putString("boxdirs", a.toString()).commit(); dirs = l; }
	private static boolean in(String p, String dir) { return (p + "/").toLowerCase(Locale.ROOT).startsWith((dir + "/").toLowerCase(Locale.ROOT)); }
	static String add(Context c, String p) throws Exception {
		if (!new File(store(), p).isDirectory()) throw new Exception("폴더를 찾지 못했어요");
		Folders.usable(store(), p); if (in(Music.place, p)) throw new Exception("앱이 쓰는 음악 폴더 전체는 추가할 수 없어요. 그 안의 폴더를 골라 주세요");
		for (String[] d : dirs) if (in(p, d[1]) || in(d[1], p)) throw new Exception("이미 추가한 「" + d[0] + "」 폴더와 겹쳐요");
		String b = p.substring(p.lastIndexOf('/') + 1), n = b; for (int k = 2; dir(n) != null; k++) n = b + " (" + k + ")";
		List<String[]> l = new ArrayList<>(dirs); l.add(new String[]{n, p}); keep(c, l); marks(c); return n;
	}
	static void drop(Context c, String n) { List<String[]> l = new ArrayList<>(); for (String[] d : dirs) if (!d[0].equals(n)) l.add(d); keep(c, l); marks(c); }

	/* Kept from other apps: an empty .nomedia file in a folder makes Android leave it out of what galleries and music players are given.
	   Only files put there by this app are ever taken away again. The phone's standard folders, and those for photos and screenshots, never get one
	   (Android could no longer save into them); the folders right inside such a one do. */
	private static final java.util.Set<String> STD = new java.util.HashSet<>(java.util.Arrays.asList("music", "podcasts", "ringtones", "alarms", "notifications", "pictures", "movies", "download", "dcim", "documents", "audiobooks", "recordings", "android"));
	static boolean std(String rel) { String r = rel.toLowerCase(Locale.ROOT), n = r.substring(r.lastIndexOf('/') + 1); return r.isEmpty() || STD.contains(r) || r.equals("dcim/camera") || n.startsWith("screenshot") || n.startsWith("screen record") || n.equals("screenrecorder"); }
	static boolean hide(Context c) { return App.prefs(c).getBoolean("boxHide", true); }
	private static void wanted(String rel, List<String> out, int depth) {
		if (!std(rel)) { out.add(rel); return; } if (depth > 2) return;
		File[] l = new File(store(), rel).listFiles(); if (l != null) for (File f : l) if (!f.getName().startsWith(".") && f.isDirectory()) wanted(rel + "/" + f.getName(), out, depth + 1);
	}
	static synchronized void marks(Context c) {
		if (android.os.Build.VERSION.SDK_INT >= 30 && !android.os.Environment.isExternalStorageManager()) return;
		List<String> want = new ArrayList<>(), have = new ArrayList<>(), now = new ArrayList<>(); if (hide(c)) for (String[] d : dirs) wanted(d[1], want, 0);
		try { JSONArray a = new JSONArray(App.prefs(c).getString("boxmarks", "[]")); for (int k = 0; k < a.length(); k++) have.add(a.getString(k)); } catch (Exception ignored) {}
		List<File> changed = new ArrayList<>();
		for (String r : have) {
			File d = new File(store(), r), f = new File(d, ".nomedia"); if (want.contains(r) && f.isFile()) { now.add(r); continue; }
			if (!f.isFile()) continue; if (f.length() == 0 && f.delete()) changed.add(d); else if (f.length() == 0) now.add(r);
		}
		for (String r : want) {
			File d = new File(store(), r), f = new File(d, ".nomedia"); if (now.contains(r) || !d.isDirectory() || f.exists()) continue;
			try { if (f.createNewFile()) { now.add(r); changed.add(d); } } catch (Exception ignored) {}
		}
		if (!now.equals(have)) { JSONArray a = new JSONArray(); for (String r : now) a.put(r); App.prefs(c).edit().putString("boxmarks", a.toString()).commit(); }
		if (changed.isEmpty()) return;
		List<String> tell = new ArrayList<>(); for (File d : changed) { tell.add(new File(d, ".nomedia").getPath()); tell.add(d.getPath()); media(d, tell, 0); }
		TidyScan.tell(c, tell);   // Android looks again at once, so they go from (or come back to) the other apps' lists
	}
	private static void media(File d, List<String> out, int depth) {
		File[] l = d.listFiles(); if (l == null || depth > 12) return;
		for (File f : l) { if (f.getName().startsWith(".") || out.size() > 6000) continue; if (f.isDirectory()) media(f, out, depth + 1); else if (A.matcher(f.getName()).matches() || IV.matcher(f.getName()).matches() || f.getName().toLowerCase(Locale.ROOT).endsWith(".heic")) out.add(f.getPath()); }
	}
	static boolean hidden(String rel) { for (File d = new File(store(), rel); d != null && !d.equals(store()); d = d.getParentFile()) if (new File(d, ".nomedia").isFile()) return true; return false; }
	private static File dir(String n) { for (String[] d : dirs) if (d[0].equals(n)) return new File(store(), d[1]); return null; }
	static boolean added(File f) { for (String[] d : dirs) if (new File(store(), d[1]).equals(f)) return true; return false; }

	static JSONArray local(Context c) {
		if (!dirs.isEmpty()) marks(c);
		JSONArray out = new JSONArray(); walk(home, "", out, 0); List<Object[]> todo = new ArrayList<>(); JSONObject t = tags(c);
		for (String[] d : dirs) mine(new File(store(), d[1]), MINE + d[0], out, t, todo, 0);
		if (!todo.isEmpty()) read(c, todo); return out;
	}
	static final java.util.regex.Pattern A = java.util.regex.Pattern.compile("(?i).+\\.(flac|mp3|m4a|aac|wav|ogg|opus|alac|aiff?|wma)$"), IV = java.util.regex.Pattern.compile("(?i).+\\.(jpe?g|jfif|png|webp|gif|bmp|avif|mp4|m4v|webm|mkv|mov|avi|wmv|ts|flv)$");
	private static void mine(File dir, String rel, JSONArray out, JSONObject tags, List<Object[]> todo, int depth) {
		File[] l = dir.listFiles(); if (l == null || depth > 16) return;
		for (File f : l) {
			String n = f.getName(), r = rel + "/" + n; if (n.startsWith(".")) continue; boolean a = A.matcher(n).matches();
			if (!a && !IV.matcher(n).matches()) { if (f.isDirectory()) mine(f, r, out, tags, todo, depth + 1); continue; }
			if (f.isDirectory()) { mine(f, r, out, tags, todo, depth + 1); continue; }
			try {
				long s = f.length(), m = f.lastModified(); JSONObject o = new JSONObject().put("p", r).put("s", s).put("m", m).put("own", 1);
				if (a) { JSONObject x; synchronized (LOCK) { x = tags.optJSONObject(f.getPath()); } if (x != null && x.optLong("s") == s && x.optLong("m") == m) o.put("d", x.optInt("d")).put("t", x.optString("t")).put("ar", x.optString("ar")).put("n", x.optInt("n")).put("c", x.optInt("c")); else todo.add(new Object[]{f, s, m}); }
				out.put(o);
			} catch (Exception ignored) {}
		}
	}
	/* lengths, titles and track numbers of those songs, read once in the background */
	private static final Object LOCK = new Object(); private static JSONObject known; private static boolean reading;
	private static File tagFile(Context c) { return new File(c.getFilesDir(), "box-tags.json"); }
	private static JSONObject tags(Context c) { synchronized (LOCK) { if (known == null) try { known = new JSONObject(new String(App.readFile(tagFile(c)), "UTF-8")); } catch (Exception e) { known = new JSONObject(); } return known; } }
	private static int num(String s) { try { return Integer.parseInt(s.split("/")[0].trim()); } catch (Exception e) { return 0; } }
	private static void read(Context c, List<Object[]> todo) {
		synchronized (LOCK) { if (reading) return; reading = true; }
		Thread th = new Thread(() -> {
			try {
				int n = 0;
				for (Object[] w : todo) {
					File f = (File) w[0]; JSONObject x = new JSONObject().put("s", w[1]).put("m", w[2]); android.media.MediaMetadataRetriever r = new android.media.MediaMetadataRetriever();
					try {
						r.setDataSource(f.getPath()); String t = r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_TITLE), a = r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_ARTIST);
						x.put("d", num(r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_DURATION)) / 1000).put("t", t == null ? "" : t).put("ar", a == null ? "" : a)
							.put("n", num(r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_CD_TRACK_NUMBER))).put("c", num(r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_DISC_NUMBER)));
					} catch (Exception ignored) {} finally { try { r.release(); } catch (Exception ignored) {} }
					byte[] save = null; synchronized (LOCK) { known.put(f.getPath(), x); if (++n % 100 == 0 || n == todo.size()) save = known.toString().getBytes("UTF-8"); }
					if (save != null) App.writeFile(tagFile(c), save);
				}
			} catch (Exception ignored) {} finally { synchronized (LOCK) { reading = false; } }
		}, "box-tags"); th.setPriority(Thread.MIN_PRIORITY); th.start();
	}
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
			if (rels.getString(k).startsWith(MINE)) continue;   // the user's own files are never deleted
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
