package com.bear.soundarchive;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Poweramp may take a moved file for a new song and drop the old one from its playlists. The next sync would then read that as
 * "taken out on the phone" and take the song out of the PC's playlist too. So the lists are noted before songs are moved, and
 * the moved songs are put back into Poweramp's lists before the next sync.
 * The note: {at, moved: {new place: 1}, lists: {list id: [place, ...]}}; places are paths from the shared storage.
 */
final class ListKeep {
	private static final Pattern PLACE = Pattern.compile("^(?:/storage/emulated/\\d+/|/?primary[:/]/?)(.+)$");
	static String place(String path) { Matcher m = PLACE.matcher(path.replace("//", "/")); return m.find() ? m.group(1) : path; }

	/** lists: [{id, items: [song id]}] as Poweramp has them now; moves: old place → new place. A note not used yet is carried on. */
	static JSONObject note(JSONObject old, JSONArray lists, Map<Long, String> places, Map<String, String> moves, long at) throws Exception {
		JSONObject moved = new JSONObject(), out = new JSONObject();
		if (old != null) {
			for (String p : keys(old.getJSONObject("moved"))) moved.put(to(p, moves), 1);
			JSONObject l = old.getJSONObject("lists");
			for (String id : keys(l)) { JSONArray a = new JSONArray(), b = l.getJSONArray(id); for (int k = 0; k < b.length(); k++) a.put(to(b.getString(k), moves)); out.put(id, a); }
		}
		for (String t : moves.values()) moved.put(t, 1);
		for (int k = 0; k < lists.length(); k++) {
			JSONObject l = lists.getJSONObject(k); String id = l.optString("id"); if (out.opt(id) != null) continue;
			JSONArray items = l.getJSONArray("items"), a = new JSONArray();
			for (int i = 0; i < items.length(); i++) { String p = places.get(items.getLong(i)); if (p != null) a.put(to(p, moves)); }
			out.put(id, a);
		}
		return new JSONObject().put("at", at).put("moved", moved).put("lists", out);
	}
	private static String to(String p, Map<String, String> moves) { String t = moves.get(p); return t == null ? p : t; }
	private static List<String> keys(JSONObject o) { List<String> l = new ArrayList<>(); java.util.Iterator<String> i = o.keys(); while (i.hasNext()) l.add(i.next()); return l; }

	/** The list with the moved songs back in their order, or null when nothing is missing. Songs taken out by the person stay out. */
	static JSONArray mend(JSONObject note, String listId, JSONArray now, Map<String, Long> ids) throws Exception {
		JSONObject lists = note.getJSONObject("lists"), moved = note.getJSONObject("moved"); if (lists.opt(listId) == null) return null;
		JSONArray was = lists.getJSONArray(listId); List<Long> cur = new ArrayList<>(); for (int k = 0; k < now.length(); k++) cur.add(now.getLong(k));
		boolean changed = false; int at = 0;
		for (int k = 0; k < was.length(); k++) {
			Long id = ids.get(was.getString(k)); if (id == null) continue;
			int i = cur.indexOf(id);
			if (i >= 0) { at = i + 1; continue; }
			if (moved.opt(was.getString(k)) == null) continue;
			cur.add(Math.min(at, cur.size()), id); at++; changed = true;
		}
		if (!changed) return null;
		JSONArray out = new JSONArray(); for (long x : cur) out.put(x); return out;
	}
	/** True once Poweramp knows every moved song of the lists: the note has done its work. */
	static boolean done(JSONObject note, Map<String, Long> ids) throws Exception {
		JSONObject lists = note.getJSONObject("lists"), moved = note.getJSONObject("moved");
		for (String id : keys(lists)) { JSONArray a = lists.getJSONArray(id); for (int k = 0; k < a.length(); k++) if (moved.opt(a.getString(k)) != null && !ids.containsKey(a.getString(k))) return false; }
		return true;
	}
}
