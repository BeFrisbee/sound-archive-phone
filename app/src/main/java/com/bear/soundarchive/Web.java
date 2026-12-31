package com.bear.soundarchive;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import java.util.Arrays;
import android.Manifest;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * The screen is a web page (assets/web) shown at https://sa.app/. Its requests to that address are answered here:
 * the page itself, the library and lyrics (from the PC, or the last copy kept on the phone), and album covers (kept on the phone once fetched).
 * The page calls the phone through the SA object: playback, downloads, settings, Poweramp sync.
 */
final class Web extends WebViewClient {
	static final String HOST = "sa.app";
	final MainActivity act;
	Web(MainActivity a) { act = a; }

	// ---------- answers to the page's requests ----------
	@Override public void onPageFinished(WebView v, String url) { act.onLoaded(); }

	/** Android may end the page's own process when memory runs short. Without this the whole app would go with it, the music too. */
	@Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { act.pageGone(v); return true; }

	@Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
		Uri u = r.getUrl();
		if (HOST.equals(u.getHost())) return false;
		try { act.startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
		return true;
	}

	@Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
		Uri u = r.getUrl();
		if (!HOST.equals(u.getHost())) return null;
		String p = u.getPath() == null ? "/" : u.getPath();
		try {
			if (p.equals("/") || p.equals("/index.html")) return asset("web/index.html", "text/html");
			if (p.startsWith("/web/")) return asset(p.substring(1), mime(p));
			if (p.equals("/pc/library")) return "1".equals(u.getQueryParameter("kept")) ? kept() : library();
			if (p.equals("/pc/album")) return pc("/album?k=" + enc(u.getQueryParameter("k")), null);
			if (p.equals("/pc/lyrics")) return lyrics(u.getQueryParameter("k"));
			if (p.equals("/cover")) return small(u.getQueryParameter("k"), u.getQueryParameter("v"), u.getQueryParameter("s"), "1".equals(u.getQueryParameter("b")));
			if (p.equals("/pc/box")) return pc("/box", new File(act.getFilesDir(), "box.json"));
			if (p.equals("/boxkept")) { File f = new File(act.getFilesDir(), "box.json"); return f.isFile() ? bytes(200, "application/json", App.readFile(f), null) : json(404, err("아직 없어요")); }
			if (p.equals("/boxcover")) { File f = Box.coverFile(act, u.getQueryParameter("p")); return f.isFile() ? bytes(200, "image/jpeg", App.readFile(f), null) : json(404, err("커버가 없어요")); }
			if (p.equals("/boximg")) return boxImage(u.getQueryParameter("p"), u.getQueryParameter("m"), "1".equals(u.getQueryParameter("s")));
			if (p.equals("/pc/wave")) return wave(u.getQueryParameter("k"));
		} catch (Exception e) { return json(500, err(Net.why(e))); }
		return json(404, err("없는 주소예요"));
	}

	static String enc(String s) { try { return URLEncoder.encode(s == null ? "" : s, "UTF-8"); } catch (Exception e) { return ""; } }
	static String mime(String p) {
		String x = p.toLowerCase(Locale.ROOT);
		if (x.endsWith(".js")) return "text/javascript"; if (x.endsWith(".css")) return "text/css"; if (x.endsWith(".woff2")) return "font/woff2";
		if (x.endsWith(".png")) return "image/png"; if (x.endsWith(".svg")) return "image/svg+xml"; return "application/octet-stream";
	}
	static String err(String m) { try { return new JSONObject().put("error", m).toString(); } catch (Exception e) { return "{}"; } }

	WebResourceResponse asset(String path, String type) throws Exception {
		InputStream in = act.getAssets().open(path);
		Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-cache");
		return new WebResourceResponse(type, "UTF-8", 200, "OK", h, in);
	}
	static WebResourceResponse bytes(int code, String type, byte[] b, Map<String, String> head) {
		Map<String, String> h = head == null ? new HashMap<>() : head;
		return new WebResourceResponse(type, "UTF-8", code, code < 400 ? "OK" : "Error", h, new ByteArrayInputStream(b));
	}
	static WebResourceResponse json(int code, String s) {
		try { return bytes(code, "application/json", s.getBytes("UTF-8"), null); } catch (Exception e) { return null; }
	}

	byte[] fromPc(String path, int timeout) throws Exception {
		if (!App.configured(act)) throw new Exception("PC 연결이 설정되지 않았어요");
		HttpURLConnection c = App.net(act).open(path, "GET");
		c.setConnectTimeout(5000); c.setReadTimeout(timeout);
		int code = c.getResponseCode();
		if (code != 200) {
			String m = Net.read(c.getErrorStream());
			try { m = new JSONObject(m).optString("error", m); } catch (Exception ignored) {}
			throw new Exception(m.isEmpty() ? "PC 응답 " + code : m);
		}
		return App.readAll(c.getInputStream());
	}

	WebResourceResponse pc(String path, File cache) {
		try {
			byte[] b = fromPc(path, 60000);
			if (cache != null) App.writeFile(cache, b);
			Map<String, String> h = new HashMap<>(); h.put("X-From", "pc");
			return bytes(200, "application/json", b, h);
		} catch (Exception e) {
			if (cache != null && cache.isFile()) {
				try { Map<String, String> h = new HashMap<>(); h.put("X-From", "cache"); h.put("X-Why", enc(Net.why(e))); return bytes(200, "application/json", App.readFile(cache), h); }
				catch (Exception ignored) {}
			}
			return json(503, err(Net.why(e)));
		}
	}

	/** What the PC sent last time, at once: the screen need not wait for the PC to answer. */
	WebResourceResponse kept() throws Exception {
		File f = new File(act.getFilesDir(), "library.json"); if (!f.isFile()) return json(404, err("아직 없어요"));
		return bytes(200, "application/json", App.readFile(f), null);
	}
	WebResourceResponse library() { return pc("/library", new File(act.getFilesDir(), "library.json")); }

	WebResourceResponse lyrics(String k) throws Exception {
		File cache = new File(new File(act.getFilesDir(), "lyrics"), App.hash(k) + ".json");
		try {
			byte[] b = fromPc("/lyrics?k=" + enc(k), 30000);
			App.writeFile(cache, b);
			return bytes(200, "application/json", b, null);
		} catch (Exception e) {
			if (cache.isFile()) return bytes(200, "application/json", App.readFile(cache), null);
			File lrc = new File(App.music(k).getPath().replaceAll("\\.[^./]+$", "") + ".lrc");
			if (lrc.isFile()) return json(200, new JSONObject().put("kind", "raw").put("text", new String(App.readFile(lrc), "UTF-8")).put("src", ".lrc 파일").toString());
			return json(200, new JSONObject().put("kind", "none").put("offline", true).toString());
		}
	}

	static final Pattern COVER = Pattern.compile("(?i)^(cover|folder|front|album|jacket)\\.(jpe?g|png|webp)$");
	/** The sound wave of a song never changes, so it is asked for only once. */
	WebResourceResponse wave(String k) throws Exception {
		File f = new File(new File(act.getFilesDir(), "waves"), App.hash(k) + ".json");
		if (!f.isFile()) App.writeFile(f, fromPc("/wave?k=" + enc(k), 120000));
		return bytes(200, "application/json", App.readFile(f), null);
	}

	/** A picture of 서랍: small ones are kept in the cache, a large one is read from the phone when it is here, else from the PC. */
	WebResourceResponse boxImage(String p, String m, boolean small) throws Exception {
		File here = Box.file(Box.PRE + p); Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store");
		if (!small) return bytes(200, Box.type(p), here.isFile() ? App.readFile(here) : fromPc("/file?p=" + enc(Box.PRE + p), 60000), h);
		File f = new File(new File(act.getCacheDir(), "boxthumb"), App.hash(p + "|" + m) + ".jpg");
		if (f.isFile()) return bytes(200, "image/jpeg", App.readFile(f), h);
		byte[] b = null;
		if (here.isFile()) try {
			android.graphics.Bitmap i = Art.read(here, 300);
			if (i == null) { android.media.MediaMetadataRetriever r = new android.media.MediaMetadataRetriever(); try { r.setDataSource(here.getPath()); if (Box.A.matcher(p).matches()) { byte[] in = r.getEmbeddedPicture(); if (in != null) i = android.graphics.BitmapFactory.decodeByteArray(in, 0, in.length); } else i = r.getFrameAtTime(1000000); if (i != null && i.getWidth() > 640) i = android.graphics.Bitmap.createScaledBitmap(i, 640, Math.max(1, 640 * i.getHeight() / i.getWidth()), true); } finally { r.release(); } }
			if (i != null) { java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); i.compress(android.graphics.Bitmap.CompressFormat.JPEG, 86, o); b = o.toByteArray(); }
		} catch (Exception | OutOfMemoryError ignored) {}
		if (b == null && Box.A.matcher(p).matches()) return json(404, err("그림이 없어요"));
		if (b == null) b = fromPc("/boxthumb?s=480&p=" + enc(p), 30000);
		App.writeFile(f, b); return bytes(200, "image/jpeg", b, h);
	}

	/** Lists show covers far smaller than they are kept: s=1 for the rows (160 px), s=2 for the tiles (420 px), made once and kept beside the others. */
	WebResourceResponse small(String k, String v, String s, boolean big) throws Exception {
		int px = "1".equals(s) ? 160 : "2".equals(s) ? 420 : 0; if (px == 0 || big) return cover(k, v, big);
		String token = v == null ? "" : v; File f = App.cover(act, k, token + "|s" + px);
		Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "max-age=31536000");
		if (f.isFile()) return bytes(200, "image/jpeg", App.readFile(f), h);
		WebResourceResponse full = cover(k, v, false); File whole = App.cover(act, k, token);
		if (full.getStatusCode() != 200 || !whole.isFile()) return full;   // a stand-in is not kept
		try {
			android.graphics.Bitmap b = Art.read(whole, px); int w = b.getWidth(), t = b.getHeight(); float z = px / (float) Math.min(w, t);
			if (z < 1) b = android.graphics.Bitmap.createScaledBitmap(b, Math.max(1, Math.round(w * z)), Math.max(1, Math.round(t * z)), true);
			java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 88, o);
			byte[] out = o.toByteArray(); App.writeFile(f, out); return bytes(200, "image/jpeg", out, h);
		} catch (Exception | OutOfMemoryError e) { return full; }
	}
	WebResourceResponse cover(String k, String v, boolean big) throws Exception {
		String token = v == null ? "" : v;
		File f = App.cover(act, k, big ? token + "|big" : token);
		File before = App.cover(act, k, token.split("\\|", -1)[0]);   // fetched by an older version, or before the cover was changed
		Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "max-age=31536000");
		if (f.isFile()) return bytes(200, "image/jpeg", App.readFile(f), h);
		try {
			byte[] b = fromPc("/cover?k=" + enc(k) + (big ? "&b=1" : ""), 30000);
			App.writeFile(f, b);
			if (!big && !before.equals(f)) before.delete();
			return bytes(200, "image/jpeg", b, h);
		} catch (Exception e) {
			if (big) return json(404, err("커버가 없어요"));   // the small one stays on the screen
			if (before.isFile()) return bytes(200, "image/jpeg", App.readFile(before), null);
			File dir = App.music(k); String[] names = dir.list();
			if (names != null) for (String n : names) if (COVER.matcher(n).matches()) return bytes(200, "image/jpeg", App.readFile(new File(dir, n)), null);
			return json(404, err("커버가 없어요"));
		}
	}

	// ---------- what the page can ask of the phone ----------
	final class Bridge {
		@JavascriptInterface public String get(String k) { return App.prefs(act).getString("w." + k, null); }
		@JavascriptInterface public void set(String k, String v) {
			SharedPreferences.Editor e = App.prefs(act).edit();
			if (v == null) e.remove("w." + k); else e.putString("w." + k, v);
			e.apply();
		}

		@JavascriptInterface public String info() {
			SharedPreferences p = App.prefs(act);
			JSONObject o = new JSONObject();
			try {
				o.put("configured", App.configured(act)).put("host", p.getString("host", "")).put("code", p.getString("code", ""))
						.put("pc", p.getString("pc", "")).put("version", Updater.currentVersion(act)).put("pa", Pa.installed(act))
						.put("storage", Build.VERSION.SDK_INT < 30 || Environment.isExternalStorageManager())
						.put("notif", Build.VERSION.SDK_INT < 33 || act.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)
						.put("metered", App.metered(act)).put("wifiOnly", p.getBoolean("wifiOnly", true)).put("warnData", p.getBoolean("warnData", true))
						.put("autoSync", p.getBoolean("autoSync", false)).put("lastSync", p.getLong("lastSync", 0)).put("lastSyncText", p.getString("lastSyncText", ""))
						.put("ahead", p.getBoolean("ahead", true)).put("gapless", p.getBoolean("gapless", true)).put("soft", p.getBoolean("soft", true)).put("xfade", p.getInt("xfade", 0)).put("xfadeAlbum", p.getBoolean("xfadeAlbum", false)).put("stop", p.getBoolean("stop", false))
						.put("boxJoin", p.getString("boxJoin", "plain")).put("boxXfade", p.getInt("boxXfade", 5)).put("boxStop", p.getBoolean("boxStop", false)).put("boxKeep", p.getBoolean("boxKeep", true)).put("boxHide", p.getBoolean("boxHide", true))
						.put("hitches", Hitch.count(act)).put("syncWaiting", p.getBoolean("syncWaiting", false)).put("pending", Ops.pending(act).length())
						.put("root", Music.place).put("insetTop", act.insetTop).put("insetBottom", act.insetBottom);
			} catch (Exception ignored) {}
			return o.toString();
		}
		@JavascriptInterface public void setFlag(String k, boolean on) {
			App.prefs(act).edit().putBoolean(k, on).apply();
			if ("autoSync".equals(k)) AutoSync.schedule(act, on);
			if (Player.self != null && (k.equals("ahead") || k.equals("gapless") || k.equals("xfadeAlbum") || k.equals("stop") || k.equals("boxStop") || k.equals("boxKeep"))) Player.send(act, "options", null);
		}
		/** How songs join in the hidden folders: plain | gap | fade, and for how many seconds. */
		@JavascriptInterface public void setBoxJoin(String how, int seconds) {
			App.prefs(act).edit().putString("boxJoin", how).putInt("boxXfade", Math.max(1, Math.min(12, seconds))).apply();
			if (Player.self != null) Player.send(act, "options", null);
		}
		/** While the phone is a remote control its volume keys turn the PC up and down. */
		@JavascriptInterface public void setRemote(boolean on) { act.remote = on; }
		@JavascriptInterface public void setXfade(int seconds) {
			App.prefs(act).edit().putInt("xfade", Math.max(0, Math.min(12, seconds))).apply();
			if (Player.self != null) Player.send(act, "options", null);
		}

		// playback
		@JavascriptInterface public void play(String queue, int index, int posMs) { Player.play(act, queue, index, posMs); }
		@JavascriptInterface public void cmd(String c, String arg) { Player.send(act, c, arg); }
		@JavascriptInterface public void cmd(String c) { Player.send(act, c, null); }   // Android picks the method by how many values were given
		@JavascriptInterface public String state() { return Player.saved(act); }
		@JavascriptInterface public String queue() { return Player.savedQueue(act); }
		@JavascriptInterface public boolean has(String k) { return App.music(k).isFile(); }
		@JavascriptInterface public boolean metered() { return App.metered(act); }

		/** Where the sound comes out: {t: bt | wire | spk, n: the name of the headphones}. */
		@JavascriptInterface public String out() {
			JSONObject o = new JSONObject();
			try {
				AudioManager am = (AudioManager) act.getSystemService(Context.AUDIO_SERVICE);
				List<AudioDeviceInfo> l;
				if (Build.VERSION.SDK_INT >= 33) l = am.getAudioDevicesForAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
				else l = Arrays.asList(am.getDevices(AudioManager.GET_DEVICES_OUTPUTS));
				String t = "spk", n = "";
				for (AudioDeviceInfo d : l) {
					int y = d.getType();
					boolean bt = y == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || y == 23 || y == 26 || y == 27;   // 23 hearing aid, 26 / 27 LE Audio (named only in newer Android)
					boolean wire = y == AudioDeviceInfo.TYPE_WIRED_HEADSET || y == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || y == AudioDeviceInfo.TYPE_USB_DEVICE || y == AudioDeviceInfo.TYPE_USB_HEADSET;
					if (bt) { t = "bt"; n = String.valueOf(d.getProductName()); break; }
					if (wire) { t = "wire"; n = String.valueOf(d.getProductName()); }
				}
				o.put("t", t).put("n", n);
			} catch (Exception ignored) {}
			return o.toString();
		}

		@JavascriptInterface public void exit() { act.runOnUiThread(act::moveTaskToBack); }
		@JavascriptInterface public void openUrl(String url) { act.runOnUiThread(() -> { try { act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {} }); }

		/** Slow work: runs in the background and answers through SA_done(id, ok, result). */
		@JavascriptInterface public void run(String id, String what, String arg) {
			("remote".equals(what) ? App.REMOTE : App.IO).execute(() -> {
				try { act.done(id, true, work(what, arg)); }
				catch (Exception e) { act.done(id, false, JSONObject.quote(Net.why(e))); }
			});
		}
	}

	volatile boolean stopDownload;
	static Sync sync;

	String work(String what, String arg) throws Exception {
		SharedPreferences p = App.prefs(act);
		switch (what) {
			case "remote": return App.net(act).remote(new JSONObject(arg)).toString();
			case "hello": {
				JSONObject j = App.net(act).get("/hello");
				p.edit().putString("pc", j.optString("pc")).apply();
				Ops.flush(act);
				return j.toString();
			}
			case "savePc": {
				JSONObject a = new JSONObject(arg);
				Net n = new Net(a.optString("host"), a.optString("code").replace(" ", ""));
				JSONObject j = n.get("/hello");
				p.edit().putString("host", n.host).putString("code", n.code).putString("pc", j.optString("pc")).apply();
				return j.toString();
			}
			case "ops": {
				JSONArray a = new JSONArray(arg);
				for (int k = 0; k < a.length(); k++) Ops.add(act, a.getJSONObject(k));
				Ops.flush(act);
				return "true";
			}
			case "pending": return Ops.pending(act).toString();
			case "lyr": return App.net(act).post("/lyr", new JSONObject(arg)).toString();
			case "local": return local().toString();
			case "download": return download(new JSONObject(arg));
			case "tidyInfo": { Tidy t = TidyScan.tidy(act); return new JSONObject().put("n", t.undoable()).put("at", t.journal.lastModified()).toString(); }
			case "tidyScan": needFiles(); return TidyScan.scan(act, new JSONArray(arg), this::tidyAt).toString();
			case "stat": {   // sizes of the PC's files, a part at a time: the list is long
				JSONArray keys = new JSONArray(arg), out = new JSONArray(); Net n = App.net(act);
				for (int k = 0; k < keys.length(); k += 400) {
					JSONArray part = new JSONArray(); for (int i = k; i < Math.min(keys.length(), k + 400); i++) part.put(keys.get(i));
					JSONArray r = n.post("/stat", new JSONObject().put("keys", part)).getJSONArray("files");
					for (int i = 0; i < r.length(); i++) if (Music.AUDIO.matcher(r.getJSONObject(i).getString("p")).matches()) out.put(new JSONArray().put(r.getJSONObject(i).getString("p")).put(r.getJSONObject(i).getLong("size")));
				}
				return out.toString();
			}
			case "tidyMove": {
				needFiles(); Tidy t = TidyScan.tidy(act); JSONArray a = new JSONArray(arg); TidyScan.Lists keep = TidyScan.lists(act); JSONObject r = t.move(a, this::tidyAt);
				Set<String> not = new HashSet<>(); for (int k = 0; k < r.getJSONArray("skipped").length(); k++) not.add(r.getJSONArray("skipped").getString(k));
				java.util.Map<String, String> went = new java.util.HashMap<>(); for (int k = 0; k < a.length(); k++) { JSONObject m = a.getJSONObject(k); if (!not.contains(m.getString("f"))) went.put(m.getString("f"), t.rel(new File(t.music, m.getString("t")))); }
				TidyScan.note(act, keep, went);
				List<String> l = new ArrayList<>(); for (int k = 0; k < a.length(); k++) { l.add(new File(t.store, a.getJSONObject(k).getString("f")).getPath()); l.add(new File(t.music, a.getJSONObject(k).getString("t")).getPath()); }
				TidyScan.tell(act, l); return r.toString();
			}
			case "tidyUndo": {
				needFiles(); Tidy t = TidyScan.tidy(act); List<String> l = new ArrayList<>(); for (JSONObject o : t.notes()) { l.add(new File(t.store, o.optString("f")).getPath()); l.add(new File(t.store, o.optString("t")).getPath()); }
				TidyScan.Lists keep = TidyScan.lists(act); java.util.Map<String, String> went = new java.util.HashMap<>(); List<JSONObject> notes = t.notes();
				JSONObject r = t.undo(this::tidyAt);
				for (JSONObject o : notes) if (o.optInt("s") == 1 && new File(t.store, o.optString("f")).isFile() && !new File(t.store, o.optString("t")).isFile()) went.put(o.optString("t"), o.optString("f"));
				TidyScan.note(act, keep, went); if (!r.optString("place").isEmpty()) setPlace(r.getString("place")); TidyScan.tell(act, l); return r.toString();
			}
			case "dirs": {   // the folders right inside one, with how many songs each holds
				needFiles(); if (arg.isEmpty() || songsIn == null) songsIn = Folders.count(Environment.getExternalStorageDirectory());
				return Folders.list(Environment.getExternalStorageDirectory(), arg, songsIn).toString();
			}
			case "dirCount": {
				needFiles(); songsIn = Folders.count(Environment.getExternalStorageDirectory()); JSONArray a = new JSONArray(arg); JSONObject o = new JSONObject();
				for (int k = 0; k < a.length(); k++) { Integer n = songsIn.get(a.getString(k)); o.put(a.getString(k), n == null ? 0 : n); }
				return o.toString();
			}
			case "mkdir": needFiles(); return JSONObject.quote(Folders.make(Environment.getExternalStorageDirectory(), new JSONObject(arg).getString("p"), new JSONObject(arg).getString("name")));
			case "setPlace": {
				needFiles(); JSONObject a = new JSONObject(arg); String old = Music.place, to = Folders.usable(Environment.getExternalStorageDirectory(), a.getString("p"));
				if (a.optBoolean("move")) TidyScan.tidy(act).notePlace(old);
				setPlace(to); return "true";
			}
			case "tidyEmpty": needFiles(); return String.valueOf(TidyScan.tidy(act).removeEmpty(new JSONArray(arg)));
			case "tidyDelete": {
				needFiles(); Tidy t = TidyScan.tidy(act); JSONArray a = new JSONArray(arg); int n = t.deleteCopies(a);
				List<String> l = new ArrayList<>(); for (int k = 0; k < a.length(); k++) l.add(new File(t.store, a.getJSONObject(k).getString("f")).getPath());
				TidyScan.tell(act, l); return String.valueOf(n);
			}
			case "boxLocal": return Box.local(act).toString();
			case "boxDirs": { JSONArray a = new JSONArray(); for (String[] d : Box.dirs) a.put(new JSONObject().put("n", d[0]).put("p", d[1]).put("h", Box.hidden(d[1]))); return a.toString(); }
			case "boxAdd": needFiles(); return JSONObject.quote(Box.add(act, arg));
			case "dlFind": return Box.find(arg).toString();
			case "boxCovers": return Box.covers(act).toString();
			case "boxCover": { JSONObject a = new JSONObject(arg); if (a.getString("p").startsWith(Box.MINE)) needFiles(); Box.cover(act, a.getString("p"), android.util.Base64.decode(a.getString("b"), android.util.Base64.DEFAULT)); return "true"; }
			case "boxHide": needFiles(); App.prefs(act).edit().putBoolean("boxHide", "1".equals(arg)).commit(); Box.marks(act); return "true";
			case "boxDrop": Box.drop(act, arg); return "true";
			case "boxDelete": return String.valueOf(Box.delete(new JSONArray(arg)));
			case "boxGet": { JSONObject a = new JSONObject(arg); return get(Box.need(a.getJSONArray("files")), ""); }
			case "boxVideo": { JSONObject a = new JSONObject(arg); act.runOnUiThread(() -> act.startActivity(new Intent(act, VideoActivity.class).putExtra("p", a.optString("p")))); return "true"; }
			case "hitches": return Hitch.all(act).toString();
			case "hitchClear": Hitch.clear(act); return "true";
			case "stopDownload": stopDownload = true; return "true";
			case "delete": return String.valueOf(delete(new JSONArray(arg)));
			case "sync": {
				if (!Pa.installed(act)) throw new Exception("Poweramp가 설치되어 있지 않아요");
				sync = new Sync(act, App.net(act));
				JSONObject plan;
				try { plan = sync.ask(); }
				catch (SecurityException e) { Pa.askPermission(act); act.runOnUiThread(() -> { try { Pa.askPermissionScreen(act); } catch (Exception ignored) {} }); throw new Exception("Poweramp에 뜨는 창에서 허용을 누른 뒤 다시 눌러 주세요"); }
				return new JSONObject().put("summary", plan.optJSONObject("summary")).put("conflicts", plan.optJSONArray("conflicts")).toString();
			}
			case "syncFinish": {
				if (sync == null || sync.plan == null) throw new Exception("동기화를 처음부터 다시 해 주세요");
				JSONObject r = sync.finish(new JSONObject(arg));
				sync = null;
				AutoSync.done(act, r.optJSONObject("summary"));
				return r.toString();
			}
			case "paPerm": Pa.askPermission(act); act.runOnUiThread(() -> { try { Pa.askPermissionScreen(act); } catch (Exception ignored) {} }); return "true";
			case "storagePerm":
				act.runOnUiThread(() -> { try { act.startActivity(new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + act.getPackageName()))); }
					catch (Exception e) { try { act.startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION)); } catch (Exception ignored) {} } });
				return "true";
			case "notifPerm": if (Build.VERSION.SDK_INT >= 33) act.runOnUiThread(() -> act.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 2)); return "true";
			case "update": {
				Updater.Release r = Updater.check(act);
				act.newer = r;
				return r == null ? "null" : new JSONObject().put("number", r.number).put("notes", notes(r.notes)).put("size", r.size).toString();
			}
			case "install": {
				Updater.Release r = act.newer;
				if (r == null) throw new Exception("새 버전을 먼저 확인해 주세요");
				if (!Updater.mayInstall(act)) throw new Exception("「이 출처 허용」을 켠 뒤 돌아와서 다시 눌러 주세요");
				Updater.install(act, r, (done, total) -> act.event("install", "{\"done\":" + done + ",\"total\":" + total + "}"));
				return "true";
			}
		}
		throw new Exception("모르는 요청이에요: " + what);
	}

	static JSONArray notes(String s) { try { return new JSONArray(s); } catch (Exception e) { return new JSONArray(); } }
	Map<String, Integer> songsIn;
	void setPlace(String p) { App.prefs(act).edit().putString("place", p).commit(); Music.place = p; }
	void needFiles() throws Exception { if (Build.VERSION.SDK_INT >= 30 && !Environment.isExternalStorageManager()) throw new Exception("먼저 설정에서 「모든 파일 접근」을 허용해 주세요"); }
	void tidyAt(int done, int total) { if (done % 10 == 0 || done == total) act.event("tidy", "{\"done\":" + done + ",\"total\":" + total + "}"); }

	/** Every song in the phone's Music folder, as library keys. */
	JSONArray local() {
		JSONArray out = new JSONArray();
		walk(Music.root(), "", out, 0);
		return out;
	}
	void walk(File dir, String rel, JSONArray out, int depth) {
		File[] list = dir.listFiles(); if (list == null || depth > 12) return;
		for (File f : list) {
			String r = rel.isEmpty() ? f.getName() : rel + "/" + f.getName();
			if (f.isDirectory()) { if (!f.getName().startsWith(".")) walk(f, r, out, depth + 1); }
			else if (Music.AUDIO.matcher(f.getName()).matches()) out.put(r);
		}
	}

	/** Fetches the chosen songs (with their lyrics and covers) into Music, in the same folders as on the PC. */
	String download(JSONObject a) throws Exception {
		if (Build.VERSION.SDK_INT >= 30 && !Environment.isExternalStorageManager()) throw new Exception("먼저 설정에서 「모든 파일 접근」을 허용해 주세요");
		boolean wifiOnly = App.prefs(act).getBoolean("wifiOnly", true);
		if (wifiOnly && !Music.onWifi(act)) throw new Exception("와이파이에서만 받도록 되어 있어요. 와이파이에 연결한 뒤 다시 눌러 주세요.");
		Net n = App.net(act);
		JSONObject st = n.post("/stat", new JSONObject().put("keys", a.getJSONArray("keys")));
		JSONArray files = st.getJSONArray("files");
		List<Music.Item> get = new ArrayList<>();
		for (int k = 0; k < files.length(); k++) {
			JSONObject f = files.getJSONObject(k);
			Music.Item it = new Music.Item(); it.rel = f.getString("p"); it.size = f.getLong("size"); it.mtime = f.getLong("mtime");
			it.dst = App.music(it.rel);
			if (it.dst.isFile() && it.dst.length() == it.size) continue;
			get.add(it);
		}
		String r = get(get, a.optString("name"));
		if (Pa.installed(act)) Pa.rescan(act);
		return r;
	}
	/** Fetches these files, with a notification and a line on the screen that say how far it is. */
	String get(List<Music.Item> get, String name) throws Exception {
		boolean wifiOnly = App.prefs(act).getBoolean("wifiOnly", true); Net n = App.net(act);
		if (wifiOnly && !Music.onWifi(act)) throw new Exception("와이파이에서만 받도록 되어 있어요. 와이파이에 연결한 뒤 다시 눌러 주세요.");
		stopDownload = false;
		Music m = new Music(act, n); m.loadManifest();
		int got;
		if (!get.isEmpty()) Fetching.begin(act, name);
		try { got = m.fetch(get, wifiOnly, new Music.Progress() {
			long last;
			@Override public void at(long done, long total, int file, int filesN, String fname) {
				Fetching.at(done, total, file, filesN);
				long now = System.currentTimeMillis(); if (now - last < 300 && done < total) return; last = now;
				try { act.event("download", new JSONObject().put("name", name).put("done", done).put("total", total).put("file", file).put("files", filesN).toString()); } catch (Exception ignored) {}
			}
			@Override public boolean stop() { return stopDownload; }
		}); } finally { Fetching.end(); }
		return new JSONObject().put("got", got).put("wanted", get.size()).put("stopped", stopDownload).toString();
	}

	/** Removes songs from the phone (with their lyrics); covers and folders go when nothing else is left in them. */
	int delete(JSONArray keys) throws Exception {
		int n = 0; Set<File> dirs = new HashSet<>();
		for (int k = 0; k < keys.length(); k++) {
			File f = App.music(keys.getString(k));
			if (!f.getCanonicalPath().startsWith(Music.root().getCanonicalPath() + File.separator)) continue;
			if (f.isFile() && f.delete()) n++;
			File lrc = new File(f.getPath().replaceAll("\\.[^./]+$", "") + ".lrc"); if (lrc.isFile()) lrc.delete();
			if (f.getParentFile() != null) dirs.add(f.getParentFile());
		}
		for (File d : dirs) {
			File cur = d;
			while (cur != null && !cur.equals(Music.root())) {
				String[] left = cur.list(); if (left == null) break;
				boolean keep = false;   // anything but covers and lyrics stays, and so does its folder
				for (String s : left) if (!COVER.matcher(s).matches() && !s.toLowerCase(Locale.ROOT).endsWith(".lrc") && !s.endsWith(".sa-part")) { keep = true; break; }
				if (keep) break;
				for (String s : left) new File(cur, s).delete();
				File up = cur.getParentFile(); cur.delete(); cur = up;
			}
		}
		if (Pa.installed(act)) Pa.rescan(act);
		return n;
	}
}
