package com.bear.soundarchive;

import android.content.Context;
import android.net.ConnectivityManager;
import android.os.Environment;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Music from the PC into the phone's Music folder, in the same folder layout as on the PC.
 * A record of what was fetched (manifest.json in the app's own storage) tells "changed on the PC" apart from
 * "changed on the phone" (Poweramp edits tags and covers in place), so phone edits are never overwritten without asking.
 */
final class Music {
	static final Pattern AUDIO = Pattern.compile("(?i).+\\.(mp3|flac|m4a|aac|ogg|opus|wav|wma|alac|ape|wv|dsf|dff|aiff?)$");

	final Context ctx; final Net net;
	Music(Context ctx, Net net) { this.ctx = ctx; this.net = net; }

	/** The folder the person chose for the app's songs, from the phone's shared storage; read from the settings when the app starts (Main). */
	static volatile String place = "Music";
	static File root() { return new File(Environment.getExternalStorageDirectory(), place); }

	static final class Item { String rel; long size, mtime; File dst; boolean phoneEdited; }
	static final class Check {
		List<Item> get = new ArrayList<>();          // to fetch
		List<Item> differ = new ArrayList<>();       // the phone copy differs and was not fetched by this app, or both sides changed
		long bytes; int have;                         // bytes to fetch, files already in place
		Set<String> wanted = new HashSet<>();
	}

	JSONObject manifest;
	File manifestFile() { return new File(ctx.getFilesDir(), "manifest.json"); }
	void loadManifest() {
		try { manifest = new JSONObject(Net.read(new java.io.FileInputStream(manifestFile()))); }
		catch (Exception e) { manifest = new JSONObject(); }
	}
	void saveManifest() {
		try (FileOutputStream o = new FileOutputStream(manifestFile())) { o.write(manifest.toString().getBytes("UTF-8")); } catch (Exception ignored) {}
	}

	/** Ask the PC which files belong on the phone and compare with what is here. */
	Check check() throws Exception {
		loadManifest();
		JSONArray files = net.post("/files", new JSONObject()).getJSONArray("files");
		Check c = new Check();
		File root = root();
		for (int k = 0; k < files.length(); k++) {
			JSONObject f = files.getJSONObject(k);
			Item it = new Item(); it.rel = f.getString("p"); it.size = f.getLong("size"); it.mtime = f.getLong("mtime");
			it.dst = new File(root, it.rel);
			c.wanted.add(it.rel.toLowerCase(Locale.ROOT));
			JSONObject m = manifest.optJSONObject(it.rel);
			if (!it.dst.exists()) { c.get.add(it); c.bytes += it.size; continue; }
			if (m == null) {   // put here by hand earlier: the same size counts as the same file
				if (it.dst.length() == it.size) { record(it); c.have++; } else { it.phoneEdited = true; c.differ.add(it); }
				continue;
			}
			boolean pcChanged = m.optLong("s") != it.size || m.optLong("m") != it.mtime;
			boolean phoneChanged = it.dst.length() != m.optLong("ps") || it.dst.lastModified() != m.optLong("pm");
			if (pcChanged && !phoneChanged) { c.get.add(it); c.bytes += it.size; }
			else if (pcChanged) { it.phoneEdited = true; c.differ.add(it); }
			else c.have++;
		}
		saveManifest();
		return c;
	}

	void record(Item it) {
		if (Box.is(it.rel)) return;
		try { manifest.put(it.rel, new JSONObject().put("s", it.size).put("m", it.mtime).put("ps", it.dst.length()).put("pm", it.dst.lastModified())); }
		catch (Exception ignored) {}
	}

	interface Progress { void at(long done, long total, int file, int files, String name); boolean stop(); }

	static boolean onWifi(Context c) {
		ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
		return cm != null && !cm.isActiveNetworkMetered();   // through Tailscale too: a VPN takes on the metered state of the network under it
	}

	/** Fetches the files; a file half-fetched before continues where it stopped. Returns how many arrived. */
	int fetch(List<Item> items, boolean wifiOnly, Progress p) throws Exception {
		long total = 0, done = 0; for (Item it : items) total += it.size;
		int n = 0;
		byte[] buf = new byte[128 * 1024];
		for (int k = 0; k < items.size(); k++) {
			if (p.stop()) break;
			if (wifiOnly && !onWifi(ctx)) throw new Exception("와이파이가 끊겨서 멈췄어요. 와이파이에 연결되면 다시 눌러 주세요.");
			Item it = items.get(k);
			// named by the version on the PC, so what is left of an older one is never carried on with; short, because a long title leaves no room for more
			String mine = ".sa-" + App.hash(it.dst.getName()).substring(0, 12) + "-";
			File part = new File(it.dst.getParentFile(), mine + Long.toHexString(it.mtime) + ".sa-part");
			File dir = it.dst.getParentFile(); if (dir != null && !dir.exists() && !dir.mkdirs()) throw new Exception("폴더를 만들지 못했어요: " + dir);
			long from = part.exists() ? part.length() : 0;
			if (from > it.size) { part.delete(); from = 0; }
			String[] beside = dir == null ? null : dir.list();
			if (beside != null) for (String s : beside) if (s.startsWith(mine) && !s.equals(part.getName()) || s.equals(it.dst.getName() + ".sa-part")) new File(dir, s).delete();
			if (from == it.size && part.exists()) done += from;   // all of it is here already, only not in its place yet
			else { HttpURLConnection c = net.file(it.rel, from);
			int code = c.getResponseCode();
			if (code == 200 && from > 0) { from = 0; }                 // the PC sent the whole file
			else if (code != 200 && code != 206) throw new Exception("「" + it.dst.getName() + "」을 받지 못했어요 (" + code + ")");
			done += from;
			try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part, from > 0)) {
				int r;
				while ((r = in.read(buf)) > 0) {
					out.write(buf, 0, r); done += r;
					p.at(done, total, k + 1, items.size(), it.dst.getName());
					if (p.stop()) break;
				}
			} finally { c.disconnect(); } }
			if (part.length() != it.size) { if (p.stop()) break; throw new Exception("「" + it.dst.getName() + "」이 끝까지 오지 않았어요"); }
			if (it.dst.exists() && !it.dst.delete()) throw new Exception("「" + it.dst.getName() + "」을 바꾸지 못했어요");
			if (!part.renameTo(it.dst)) throw new Exception("「" + it.dst.getName() + "」을 저장하지 못했어요");
			it.dst.setLastModified(it.mtime);
			record(it); n++;
			if (n % 20 == 0) saveManifest();
		}
		saveManifest();
		return n;
	}

	static final class Extra { File file; String rel; boolean moved; }

	/** Songs in the phone's Music folder that are not on the PC's list. "moved" = the same song (file + folder name) is on the list elsewhere. */
	List<Extra> extras(Check c) {
		Set<String> nameFolder = new HashSet<>();
		for (String w : c.wanted) { String[] p = w.split("/"); if (p.length >= 2) nameFolder.add(p[p.length - 2] + "/" + p[p.length - 1]); nameFolder.add("*/" + p[p.length - 1]); }
		List<Extra> out = new ArrayList<>();
		walk(root(), "", c, nameFolder, out, 0);
		return out;
	}

	void walk(File dir, String rel, Check c, Set<String> nameFolder, List<Extra> out, int depth) {
		File[] list = dir.listFiles(); if (list == null || depth > 12) return;
		for (File f : list) {
			String r = rel.isEmpty() ? f.getName() : rel + "/" + f.getName();
			if (f.isDirectory()) { if (!f.getName().startsWith(".") && !Box.added(f)) walk(f, r, c, nameFolder, out, depth + 1); continue; }
			if (!AUDIO.matcher(f.getName()).matches()) continue;
			String low = r.toLowerCase(Locale.ROOT);
			if (c.wanted.contains(low)) continue;
			Extra e = new Extra(); e.file = f; e.rel = r;
			String[] p = low.split("/");
			e.moved = p.length >= 2 && nameFolder.contains(p[p.length - 2] + "/" + p[p.length - 1]);
			out.add(e);
		}
	}

	/** Deletes the chosen files (and the .lrc beside them), then folders left empty. */
	int delete(List<Extra> list) {
		int n = 0;
		for (Extra e : list) {
			if (e.file.delete()) n++;
			String base = e.file.getName().replaceAll("\\.[^.]+$", "");
			File lrc = new File(e.file.getParentFile(), base + ".lrc"); if (lrc.exists()) lrc.delete();
			File d = e.file.getParentFile();
			while (d != null && !d.equals(root())) {
				String[] left = d.list();
				if (left == null || left.length > 0) break;
				File up = d.getParentFile(); d.delete(); d = up;
			}
		}
		return n;
	}
}
