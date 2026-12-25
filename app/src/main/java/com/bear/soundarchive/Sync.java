package com.bear.soundarchive;

import android.content.ContentResolver;
import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Map;

/**
 * One sync: send what Poweramp holds to the PC, get back what to change here, change it, then tell the PC it is done.
 * The PC keeps the record of the last sync and does all the matching; nothing on the PC changes until {@link #finish}.
 */
final class Sync {
	final Context ctx; final Net net;
	Map<Long, Pa.Song> songs;
	JSONObject plan;
	Sync(Context ctx, Net net) { this.ctx = ctx; this.net = net; }

	/** Step 1: ask the PC. Returns the plan (with any star conflicts for the person to settle). */
	JSONObject ask() throws Exception {
		ContentResolver cr = ctx.getContentResolver();
		songs = Pa.songs(cr);
		if (TidyScan.mend(ctx, songs)) Pa.reload(ctx, "playlists");   // lists that lost songs only because the files were moved
		JSONArray tracks = new JSONArray();
		for (Pa.Song s : songs.values())
			tracks.put(new JSONObject().put("id", s.id).put("path", pcPath(s.path())).put("rating", s.rating).put("total", s.total).put("playedAt", s.playedAt));
		JSONObject body = new JSONObject().put("tracks", tracks).put("lists", Pa.lists(cr));
		return plan = net.post("/sync", body);
	}

	/** The PC finds a song by what comes after "Music/", whatever the app's folder on this phone is called. */
	static String pcPath(String path) { String p = ListKeep.place(path), root = Music.place + "/"; return p.startsWith(root) ? "primary/Music/" + p.substring(root.length()) : path; }

	/** Step 2: change Poweramp, settle conflicts with the person's choices ({key: "pc"|"phone"}), then tell the PC. */
	JSONObject finish(JSONObject choices) throws Exception {
		ContentResolver cr = ctx.getContentResolver();
		JSONArray r = plan.optJSONArray("ratings");
		for (int k = 0; r != null && k < r.length(); k++) { JSONObject x = r.getJSONObject(k); Pa.setRating(cr, x.getLong("id"), x.getInt("to")); }
		JSONArray cf = plan.optJSONArray("conflicts");
		for (int k = 0; cf != null && k < cf.length(); k++) {
			JSONObject x = cf.getJSONObject(k);
			if (!"phone".equals(choices.optString(x.getString("k"), "pc"))) Pa.setRating(cr, x.getLong("id"), stars(x.getDouble("pc")));
		}
		JSONArray n = plan.optJSONArray("counts");
		for (int k = 0; n != null && k < n.length(); k++) { JSONObject x = n.getJSONObject(k); Pa.setCount(cr, x.getLong("id"), x.getInt("to")); }
		JSONObject created = new JSONObject(), replaced = new JSONObject();
		JSONObject lists = plan.optJSONObject("lists");
		if (lists != null) {
			JSONArray rm = lists.optJSONArray("remove");
			for (int k = 0; rm != null && k < rm.length(); k++) Pa.removeList(cr, rm.getLong(k));
			JSONArray rp = lists.optJSONArray("replace");
			for (int k = 0; rp != null && k < rp.length(); k++) {
				JSONObject x = rp.getJSONObject(k);
				long id = x.getLong("id"), now = Pa.replaceList(cr, id, x.getString("name"), x.getJSONArray("items"), songs);
				if (now != id && now > 0) replaced.put(String.valueOf(id), now);
			}
			JSONArray cr8 = lists.optJSONArray("create");
			for (int k = 0; cr8 != null && k < cr8.length(); k++) {
				JSONObject x = cr8.getJSONObject(k);
				long id = Pa.makeList(cr, x.getString("name"), x.getJSONArray("items"), songs);
				if (id > 0) created.put(x.getString("tmp"), id);
			}
		}
		Pa.reload(ctx, "folder_files");
		Pa.reload(ctx, "playlists");
		return net.post("/commit", new JSONObject().put("token", plan.getString("token")).put("choices", choices).put("created", created).put("replaced", replaced));
	}

	static int stars(double v) { return v > 0 ? (int) Math.max(1, Math.min(5, Math.round(v))) : 0; }
}
