package com.bear.soundarchive;

import android.os.Build;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/** Talks to SOUND ARCHIVE on the PC, over Tailscale. Every request carries the 6-digit connection code. */
final class Net {
	static final int PORT = 47800;
	final String host, code;
	Net(String host, String code) { this.host = host.trim(); this.code = code.trim(); }

	String base() { return "http://" + host + ":" + PORT; }

	HttpURLConnection open(String path, String method) throws Exception {
		HttpURLConnection c = (HttpURLConnection) new URL(base() + path).openConnection();
		c.setRequestMethod(method);
		c.setConnectTimeout(8000); c.setReadTimeout(150000);
		c.setRequestProperty("X-Code", code);
		c.setRequestProperty("X-Device", Build.MODEL);
		return c;
	}

	JSONObject get(String path) throws Exception { return answer(open(path, "GET")); }

	JSONObject post(String path, JSONObject body) throws Exception {
		HttpURLConnection c = open(path, "POST");
		byte[] b = body.toString().getBytes(StandardCharsets.UTF_8);
		c.setDoOutput(true); c.setFixedLengthStreamingMode(b.length);
		c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
		try (OutputStream o = c.getOutputStream()) { o.write(b); }
		return answer(c);
	}

	/** For the remote control: no long waiting. */
	JSONObject remote(JSONObject body) throws Exception {
		HttpURLConnection c = open("/remote", "POST"); c.setConnectTimeout(4000); c.setReadTimeout(8000);
		byte[] b = body.toString().getBytes(StandardCharsets.UTF_8); c.setDoOutput(true); c.setFixedLengthStreamingMode(b.length); c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
		try (OutputStream o = c.getOutputStream()) { o.write(b); }
		return answer(c);
	}

	static JSONObject answer(HttpURLConnection c) throws Exception {
		int code = c.getResponseCode();
		InputStream in = code < 400 ? c.getInputStream() : c.getErrorStream();
		String s = read(in);
		JSONObject j;
		try { j = new JSONObject(s); } catch (Exception e) { throw new Exception("PC 응답을 읽지 못했어요 (" + code + ")"); }
		if (code >= 400) throw new Exception(j.optString("error", "PC가 거절했어요 (" + code + ")"));
		return j;
	}

	/** A file from the PC, from byte {@code from} on. */
	HttpURLConnection file(String rel, long from) throws Exception {
		HttpURLConnection c = open("/file?p=" + URLEncoder.encode(rel, "UTF-8"), "GET");
		if (from > 0) c.setRequestProperty("Range", "bytes=" + from + "-");
		return c;
	}

	static String read(InputStream in) throws Exception {
		if (in == null) return "";
		try (InputStream i = in) {
			ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[16384]; int k;
			while ((k = i.read(buf)) > 0) b.write(buf, 0, k);
			return b.toString("UTF-8");
		}
	}

	/** Turns network failures into a sentence. */
	static String why(Exception e) {
		String m = String.valueOf(e.getMessage());
		if (e instanceof java.net.SocketTimeoutException || m.contains("timed out")) return "PC가 답하지 않아요. PC가 켜져 있고 사운드 아카이브가 열려 있는지 확인해 주세요.";
		if (e instanceof java.net.ConnectException || m.contains("ECONNREFUSED") || m.contains("Failed to connect")) return "PC에 연결할 수 없어요. 사운드 아카이브의 「폰 연결」이 켜져 있는지, 폰의 테일스케일이 켜져 있는지 확인해 주세요.";
		if (e instanceof java.net.UnknownHostException) return "PC 주소를 찾을 수 없어요. 주소를 다시 확인해 주세요.";
		return m;
	}
}
