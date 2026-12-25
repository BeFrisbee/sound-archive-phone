package com.bear.soundarchive;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;

import org.json.JSONObject;

import java.io.File;
import java.net.HttpURLConnection;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/** The cover of a song in the queue, for the notification and the home-screen widget: these also change while no page is open to fetch it. */
final class Art {
	private static final Set<String> asked = Collections.synchronizedSet(new HashSet<>());

	/** The picture kept on the phone, or the one beside the song in its folder; null when there is none yet. */
	static File here(Context c, JSONObject item) {
		File f = App.cover(c, item.optString("ak"), item.optString("cv")); if (f.isFile()) return f;
		File dir = App.music(item.optString("k")).getParentFile(); String[] l = dir == null ? null : dir.list();
		if (l != null) for (String s : l) if (Web.COVER.matcher(s).matches()) return new File(dir, s);
		return null;
	}

	/** Gets it from the PC when the phone has not kept it, then calls back (on another thread). One try at a time for each cover. */
	static void fetch(Context c, JSONObject item, Runnable done) {
		String ak = item.optString("ak"); File to = App.cover(c, ak, item.optString("cv"));
		if (to.isFile() || !App.configured(c) || !asked.add(to.getName())) return;
		Context app = c.getApplicationContext();
		App.NET.execute(() -> {
			boolean ok = false;
			try {
				HttpURLConnection h = App.net(app).open("/cover?k=" + Web.enc(ak), "GET"); h.setReadTimeout(30000);
				if (h.getResponseCode() == 200) { App.writeFile(to, App.readAll(h.getInputStream())); ok = true; }
				h.disconnect();
			} catch (Exception ignored) {} finally { asked.remove(to.getName()); }
			if (ok) done.run();
		});
	}

	/** Read no larger than needed: at least {@code px} on its shorter side when the file has that much. */
	static Bitmap read(File f, int px) {
		BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeFile(f.getPath(), o);
		int n = 1; while (Math.min(o.outWidth, o.outHeight) / (n * 2) >= px) n *= 2;
		o.inJustDecodeBounds = false; o.inSampleSize = n; return BitmapFactory.decodeFile(f.getPath(), o);
	}
}
