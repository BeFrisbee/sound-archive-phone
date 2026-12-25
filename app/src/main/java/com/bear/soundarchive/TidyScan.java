package com.bear.soundarchive;

import android.content.Context;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.media.MediaScannerConnection;
import android.os.Environment;
import android.provider.MediaStore;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** What the phone's own songs say about themselves (title, album, artist, length), for matching them with the PC's. */
final class TidyScan {
	static Tidy tidy(Context c) { return tidy(c, new JSONArray()); }
	static Tidy tidy(Context c, JSONArray sources) {
		List<String> l = new java.util.ArrayList<>(); for (int k = 0; k < sources.length(); k++) l.add(sources.optString(k));
		return new Tidy(Environment.getExternalStorageDirectory(), Music.root(), l, new File(c.getFilesDir(), "tidy.log"));
	}

	static JSONArray scan(Context c, JSONArray sources, Tidy.Progress p) throws Exception {
		Tidy t = tidy(c, sources); List<File> files = t.songs(); Map<String, JSONObject> known = new HashMap<>();
		try (Cursor q = c.getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, new String[]{MediaStore.Audio.Media.DATA, MediaStore.Audio.Media.TITLE, MediaStore.Audio.Media.ALBUM, MediaStore.Audio.Media.ARTIST, MediaStore.Audio.Media.TRACK, MediaStore.Audio.Media.DURATION, MediaStore.Audio.Media.SIZE}, null, null, null)) {
			while (q != null && q.moveToNext()) known.put(q.getString(0), new JSONObject().put("t", or(q.getString(1))).put("al", or(q.getString(2))).put("ar", or(q.getString(3))).put("no", q.getInt(4) % 1000).put("d", q.getLong(5)).put("z", q.getLong(6)));
		} catch (Exception ignored) {}
		JSONArray out = new JSONArray(); int n = 0;
		for (File f : files) {
			JSONObject o = known.get(f.getPath());
			if (o == null || o.optLong("d") <= 0 || o.optLong("z") != f.length()) o = read(f);   // not in the phone's list yet, or changed since
			o.remove("z"); out.put(o.put("p", t.rel(f)).put("s", f.length()));
			if (++n % 20 == 0 || n == files.size()) p.at(n, files.size());
		}
		return out;
	}
	private static String or(String s) { return s == null || s.equals("<unknown>") ? "" : s; }
	private static JSONObject read(File f) throws Exception {
		JSONObject o = new JSONObject(); MediaMetadataRetriever m = new MediaMetadataRetriever();
		try {
			m.setDataSource(f.getPath());
			o.put("t", or(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE))).put("al", or(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ALBUM))).put("ar", or(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST)));
			String no = or(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_CD_TRACK_NUMBER)).replaceAll("\\D.*$", ""), d = or(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION));
			o.put("no", no.isEmpty() || no.length() > 4 ? 0 : Integer.parseInt(no)).put("d", d.isEmpty() ? 0 : Long.parseLong(d));
		} catch (Exception ignored) {} finally { try { m.release(); } catch (Exception ignored) {} }
		return o;
	}

	/** Tells the phone's music list and Poweramp that files have moved. */
	static void tell(Context c, List<String> paths) {
		if (!paths.isEmpty()) MediaScannerConnection.scanFile(c, paths.toArray(new String[0]), null, null);
		if (Pa.installed(c)) Pa.rescan(c);
	}

	/* ---- Poweramp's playlists over a move ---- */
	private static File keepFile(Context c) { return new File(c.getFilesDir(), "lists-keep.json"); }
	private static JSONObject keep(Context c) { try { return keepFile(c).isFile() ? new JSONObject(Net.read(new java.io.FileInputStream(keepFile(c)))) : null; } catch (Exception e) { return null; } }
	private static void save(Context c, JSONObject o) throws Exception { try (java.io.FileOutputStream w = new java.io.FileOutputStream(keepFile(c))) { w.write(o.toString().getBytes("UTF-8")); } }

	/** What Poweramp's lists hold right now, to be noted once the songs have moved; null without Poweramp. */
	static final class Lists { JSONArray lists; Map<Long, String> places = new HashMap<>(); }
	static Lists lists(Context c) {
		if (!Pa.installed(c)) return null;
		try { Lists l = new Lists(); for (Pa.Song s : Pa.songs(c.getContentResolver()).values()) l.places.put(s.id, ListKeep.place(s.path())); l.lists = Pa.lists(c.getContentResolver()); return l; }
		catch (Exception e) { return null; }
	}
	static void note(Context c, Lists l, Map<String, String> moves) throws Exception {
		if (l != null && !moves.isEmpty()) save(c, ListKeep.note(keep(c), l.lists, l.places, moves, System.currentTimeMillis()));
	}
	/** Before a sync: moved songs go back into the lists they were in. True when a list was changed. */
	static boolean mend(Context c, Map<Long, Pa.Song> songs) throws Exception {
		JSONObject note = keep(c); if (note == null) return false;
		Map<String, Long> ids = new HashMap<>(); for (Pa.Song s : songs.values()) ids.put(ListKeep.place(s.path()), s.id);
		JSONArray lists = Pa.lists(c.getContentResolver()); boolean any = false;
		for (int k = 0; k < lists.length(); k++) {
			JSONObject l = lists.getJSONObject(k); JSONArray to = ListKeep.mend(note, l.optString("id"), l.getJSONArray("items"), ids);
			if (to != null) { Pa.replaceList(c.getContentResolver(), l.getLong("id"), l.getString("name"), to, songs); any = true; }
		}
		if (ListKeep.done(note, ids) || System.currentTimeMillis() - note.optLong("at") > 60L * 86400000L) keepFile(c).delete();
		return any;
	}
}
