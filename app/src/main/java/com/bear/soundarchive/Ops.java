package com.bear.soundarchive;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;

/**
 * Changes made on the phone (stars, plays, playlist additions) wait here until the PC takes them,
 * so nothing is lost while the PC is off or out of reach. They are sent in the order they happened.
 */
final class Ops {
	private static final Object LOCK = new Object();
	private static boolean flushing;

	static File file(Context c) { return new File(c.getFilesDir(), "ops.json"); }

	static JSONArray pending(Context c) {
		synchronized (LOCK) {
			try { return new JSONArray(new String(App.readFile(file(c)), "UTF-8")); } catch (Exception e) { return new JSONArray(); }
		}
	}

	static void add(Context c, JSONObject op) {
		synchronized (LOCK) {
			JSONArray a = pending(c);
			try { if (!op.has("at")) op.put("at", System.currentTimeMillis()); } catch (Exception ignored) {}
			a.put(op);
			save(c, a);
		}
	}

	private static void save(Context c, JSONArray a) {
		try { App.writeFile(file(c), a.toString().getBytes("UTF-8")); } catch (Exception ignored) {}
	}

	/** Sends what is waiting; quietly keeps it for later when the PC cannot be reached. */
	static void flush(Context c) {
		Context app = c.getApplicationContext();
		synchronized (LOCK) { if (flushing) return; flushing = true; }
		App.IO.execute(() -> {
			boolean more = false;
			try {
				if (!App.configured(app)) return;
				JSONArray a = pending(app);
				if (a.length() == 0) return;
				App.net(app).post("/ops", new JSONObject().put("ops", a));
				synchronized (LOCK) {   // keep anything added while sending
					JSONArray now = pending(app), rest = new JSONArray();
					for (int k = a.length(); k < now.length(); k++) rest.put(now.get(k));
					save(app, rest);
					more = rest.length() > 0;
				}
			} catch (Exception ignored) {
			} finally {
				synchronized (LOCK) { flushing = false; }
				if (more) flush(app);   // changed again while the last ones were on their way
			}
		});
	}
}
