package com.bear.soundarchive;

import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;

/** Everything this app reads from and writes to Poweramp (github.com/maxmpz/powerampapi). */
final class Pa {
	static final String PKG = "com.maxmpz.audioplayer";
	static final String RECEIVER = "com.maxmpz.audioplayer.player.PowerampAPIReceiver";
	static final String ACTIVITY = "com.maxmpz.audioplayer.PowerampAPIActivity";
	static final Uri ROOT = Uri.parse("content://com.maxmpz.audioplayer.data");
	static final Uri FILES = ROOT.buildUpon().appendEncodedPath("files").build();
	static final Uri PLAYLISTS = ROOT.buildUpon().appendEncodedPath("playlists").build();
	static final String[] COLS = {"folder_files._id", "folder_files.name", "folders.path", "rating", "folder_files.total_played_times", "folder_files.played_at"};

	private static volatile long asked; private static volatile boolean there;
	static boolean installed(Context c) {
		long now = android.os.SystemClock.elapsedRealtime(); if (asked > 0 && now - asked < 15000) return there;
		try { c.getPackageManager().getPackageInfo(PKG, 0); there = true; } catch (Exception e) { there = false; }
		asked = now; return there;
	}

	static void askPermission(Context c) {
		Intent i = new Intent("com.maxmpz.audioplayer.ACTION_ASK_FOR_DATA_PERMISSION");
		i.setPackage(PKG); i.putExtra("pak", c.getPackageName()); i.setComponent(new ComponentName(PKG, RECEIVER));
		c.sendBroadcast(i);
	}

	static void askPermissionScreen(Context c) {
		Intent a = new Intent("com.maxmpz.audioplayer.ACTION_ASK_FOR_DATA_PERMISSION");
		a.putExtra("pak", c.getPackageName()); a.setComponent(new ComponentName(PKG, ACTIVITY));
		a.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
		c.startActivity(a);
	}

	static void reload(Context c, String table) {
		Intent i = new Intent("com.maxmpz.audioplayer.ACTION_RELOAD_DATA");
		i.setPackage(PKG); i.putExtra("pak", c.getPackageName()); i.putExtra("table", table); i.setComponent(new ComponentName(PKG, RECEIVER));
		c.sendBroadcast(i);
	}

	/** Ask Poweramp to look at its music folders again (only what changed), after songs were added or removed. */
	static void rescan(Context c) {
		Intent i = new Intent("com.maxmpz.audioplayer.ACTION_SCAN_DIRS");
		i.setPackage(PKG); i.putExtra("fastScan", true); i.putExtra("cause", "Sound Archive phone helper");
		i.setComponent(new ComponentName(PKG, RECEIVER));
		c.sendBroadcast(i);
	}

	/** One song as Poweramp knows it. */
	static final class Song { long id; String folder, name; int rating, total; long playedAt; String path() { return folder + name; } }

	/** All songs; throws SecurityException until Poweramp has allowed this app in. */
	static Map<Long, Song> songs(ContentResolver cr) {
		Map<Long, Song> out = new HashMap<>();
		try (Cursor c = cr.query(FILES, COLS, null, null, null)) {
			if (c == null) throw new SecurityException("Poweramp가 곡 목록을 주지 않았어요");
			while (c.moveToNext()) {
				Song s = new Song();
				s.id = c.getLong(0); s.name = c.getString(1); s.folder = c.getString(2);
				s.rating = c.getInt(3); s.total = c.getInt(4); s.playedAt = c.getLong(5);
				if (s.name != null && s.folder != null) out.put(s.id, s);
			}
		}
		return out;
	}

	/** User playlists with their songs in order: [{id, name, items:[song id]}] */
	static JSONArray lists(ContentResolver cr) throws Exception {
		JSONArray out = new JSONArray();
		try (Cursor c = cr.query(PLAYLISTS, new String[]{"playlists._id", "playlists.playlist"}, null, null, null)) {
			if (c == null) throw new Exception("Poweramp가 재생목록을 주지 않았어요");
			while (c.moveToNext()) {
				long id = c.getLong(0);
				JSONArray items = new JSONArray();
				Uri u = PLAYLISTS.buildUpon().appendEncodedPath(id + "/files").build();
				try (Cursor e = cr.query(u, new String[]{"folder_file_id"}, null, null, "playlist_entries.sort")) {
					if (e == null) throw new Exception("Poweramp가 재생목록을 주지 않았어요");   // must not look like an emptied list
					while (e.moveToNext()) items.put(e.getLong(0));
				}
				out.put(new JSONObject().put("id", id).put("name", c.getString(1)).put("items", items));
			}
		}
		return out;
	}

	static Uri song(long id) { return FILES.buildUpon().appendEncodedPath(String.valueOf(id)).build(); }

	static boolean setRating(ContentResolver cr, long id, int stars) {
		ContentValues v = new ContentValues(); v.put("rating", stars);
		return cr.update(song(id), v, null, null) > 0;
	}

	static boolean setCount(ContentResolver cr, long id, int n) {
		ContentValues v = new ContentValues(); v.put("played_times", n); v.put("total_played_times", n);
		return cr.update(song(id), v, null, null) > 0;
	}

	/** Makes a playlist and fills it; returns its id, or -1. */
	static long makeList(ContentResolver cr, String name, JSONArray ids, Map<Long, Song> songs) throws Exception {
		ContentValues v = new ContentValues(); v.put("playlist", name);
		Uri pl = cr.insert(PLAYLISTS, v);
		if (pl == null) return -1;
		long id = Long.parseLong(pl.getLastPathSegment());
		fill(cr, id, ids, songs);
		return id;
	}

	static void fill(ContentResolver cr, long listId, JSONArray ids, Map<Long, Song> songs) throws Exception {
		Uri entries = PLAYLISTS.buildUpon().appendEncodedPath(listId + "/files").build();
		for (int k = 0; k < ids.length(); k++) {
			Song s = songs.get(ids.getLong(k)); if (s == null) continue;
			ContentValues e = new ContentValues();
			e.put("folder_file_id", s.id); e.put("folder_path", s.folder); e.put("file_name", s.name); e.put("sort", k);
			cr.insert(entries, e);
		}
	}

	/** Puts new contents into a playlist; returns its id (a new one if Poweramp had to make the list again). */
	static long replaceList(ContentResolver cr, long id, String name, JSONArray ids, Map<Long, Song> songs) throws Exception {
		Uri entries = PLAYLISTS.buildUpon().appendEncodedPath(id + "/files").build();
		boolean cleared;
		try { cr.delete(entries, null, null); cleared = countEntries(cr, id) == 0; }
		catch (Exception e) { cleared = false; }
		if (!cleared) {   // cannot empty it in place: make the list again
			cr.delete(PLAYLISTS.buildUpon().appendEncodedPath(String.valueOf(id)).build(), null, null);
			return makeList(cr, name, ids, songs);
		}
		ContentValues v = new ContentValues(); v.put("playlist", name);
		try { cr.update(PLAYLISTS.buildUpon().appendEncodedPath(String.valueOf(id)).build(), v, null, null); } catch (Exception ignored) {}
		fill(cr, id, ids, songs);
		return id;
	}

	static int countEntries(ContentResolver cr, long id) {
		try (Cursor e = cr.query(PLAYLISTS.buildUpon().appendEncodedPath(id + "/files").build(), new String[]{"folder_file_id"}, null, null, null)) {
			return e == null ? 0 : e.getCount();
		}
	}

	static void removeList(ContentResolver cr, long id) {
		cr.delete(PLAYLISTS.buildUpon().appendEncodedPath(String.valueOf(id)).build(), null, null);
	}
}
