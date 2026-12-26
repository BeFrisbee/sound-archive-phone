package com.bear.soundarchive;

import android.content.Context;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;

/** Writes down the moments when the sound fell behind the clock, with what was going on then: the cause cannot be guessed from the outside. */
final class Hitch {
	static final int LEAST = 70, MOST = 60;
	private static File file(Context c) { return new File(c.getFilesDir(), "hitches.json"); }
	static synchronized JSONArray all(Context c) { try { return new JSONArray(new String(App.readFile(file(c)), "UTF-8")); } catch (Exception e) { return new JSONArray(); } }
	private static int n = -1;   // asked for at every redraw, so not read from the file each time
	static synchronized int count(Context c) { if (n < 0) n = all(c).length(); return n; }
	static synchronized void clear(Context c) { file(c).delete(); n = 0; }
	static synchronized void add(Context c, JSONObject o) {
		try {
			o.put("at", System.currentTimeMillis()).put("out", out(c)); JSONArray a = all(c), l = new JSONArray(); a.put(o);
			for (int k = Math.max(0, a.length() - MOST); k < a.length(); k++) l.put(a.get(k));
			App.writeFile(file(c), l.toString().getBytes("UTF-8")); n = l.length();
		} catch (Exception ignored) {}
	}
	private static String out(Context c) {
		String t = "spk"; AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
		for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) { int y = d.getType();
			if (y == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || y == 26 || y == 27) return "bt";
			if (y == AudioDeviceInfo.TYPE_WIRED_HEADSET || y == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || y == AudioDeviceInfo.TYPE_USB_DEVICE || y == AudioDeviceInfo.TYPE_USB_HEADSET) t = "wire"; }
		return t;
	}
}
