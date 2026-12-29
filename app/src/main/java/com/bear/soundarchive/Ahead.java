package com.bear.soundarchive;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * The next songs of the queue, fetched from the PC before their turn, so that they start at once and a weak connection
 * is not heard. They live in a temporary folder and are thrown away as the queue moves on; nothing goes into the music folder.
 */
final class Ahead {
	interface Host { boolean busy(); void ready(String key); }   // busy = the song being heard is waiting for data itself: let it go first
	final File dir; final Host host;
	private List<String> wants = new ArrayList<>(); private Net net; private Thread worker; private volatile boolean closed;

	Ahead(File dir, Host host) { this.dir = dir; this.host = host; File[] l = dir.listFiles(); if (l != null) for (File f : l) f.delete(); dir.mkdirs(); }

	private File at(String k) { return new File(dir, App.hash(k) + k.substring(Math.max(0, k.lastIndexOf('.'))).replace('/', '_')); }
	/** The fetched song, or null while it is not completely here. */
	File file(String k) { File f = at(k); return f.isFile() ? f : null; }
	void drop(String k) { at(k).delete(); }

	/** next: songs to fetch, in this order; keep: others that stay for now (the one playing, the one before). */
	/* A song of this size (an hour of music) is not fetched beforehand: it would take a long while and, away from home, a lot of data. It starts straight from the PC. */
	static final long MOST = 160L * 1024 * 1024;
	private final Set<String> large = java.util.Collections.synchronizedSet(new HashSet<>());
	synchronized void want(Net n, List<String> next, List<String> keep) {
		if (closed) return; net = n; if (!next.equals(wants)) wants = new ArrayList<>(next);
		Set<String> names = new HashSet<>(); for (String k : next) { names.add(at(k).getName()); names.add(at(k).getName() + ".part"); } for (String k : keep) names.add(at(k).getName());
		File[] l = dir.listFiles(); if (l != null) for (File f : l) if (!names.contains(f.getName())) f.delete();
		if (worker == null && todo() != null) { worker = new Thread(this::work, "ahead"); worker.setPriority(Thread.MIN_PRIORITY); worker.start(); }
	}
	private synchronized String todo() { if (!closed) for (String k : wants) if (!at(k).isFile() && !large.contains(k)) return k; return null; }
	private synchronized boolean wanted(String k) { return !closed && wants.contains(k); }
	synchronized boolean working() { return worker != null; }
	/* Not as fast as it goes: taking a whole song at full speed over Wi-Fi can disturb Bluetooth earphones, which share the air with it,
	   and the song being streamed. This is still about ten times as fast as a FLAC plays. */
	private static final int PER_SECOND = 1500 * 1024;
	private synchronized Net net() { return net; }

	private void work() {
		int fails = 0;
		while (true) {
			String k; synchronized (this) { k = todo(); if (k == null || fails >= 6) { worker = null; return; } }
			try { if (get(k)) { fails = 0; host.ready(k); } else if (large.contains(k)) host.ready(k); }
			catch (Exception e) { fails++; pause(fails * 3000L); }   // what has arrived stays, and the rest is asked for next time
		}
	}
	private static void pause(long ms) { try { Thread.sleep(ms); } catch (InterruptedException ignored) {} }

	private boolean get(String k) throws Exception {
		File to = at(k), part = new File(to.getPath() + ".part"); long from = part.isFile() ? part.length() : 0;
		HttpURLConnection c = net().file(k, from); c.setReadTimeout(20000);
		try {
			int code = c.getResponseCode();
			if (code == 416) { part.delete(); throw new Exception("again"); }
			if (code != 200 && code != 206) throw new Exception("HTTP " + code);
			if (code == 200) from = 0;
			long len = c.getContentLengthLong(), n = 0;
			if (from + len > MOST) { large.add(k); part.delete(); return false; }
			try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part, from > 0)) {
				byte[] b = new byte[32 * 1024]; int r; long t0 = System.nanoTime();
				while ((r = in.read(b)) > 0) { out.write(b, 0, r); n += r; if (!wanted(k)) break; long early = n * 1000 / PER_SECOND - (System.nanoTime() - t0) / 1000000; if (early > 5) pause(Math.min(early, 500)); for (int w = 0; w < 40 && host.busy() && wanted(k); w++) pause(250); }
			}
			if (!wanted(k)) { part.delete(); return false; }
			if (len >= 0 && n != len) throw new Exception("cut short");
			synchronized (this) { if (!wanted(k)) { part.delete(); return false; } return part.renameTo(to); }
		} finally { c.disconnect(); }
	}

	synchronized void close() { closed = true; wants.clear(); File[] l = dir.listFiles(); if (l != null) for (File f : l) f.delete(); }
}
