package com.bear.soundarchive;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

import org.json.JSONObject;

/** The player's one window: a full-screen page (assets/web/index.html) drawn under the status and navigation bars. */
public class MainActivity extends Activity {
	WebView web;
	Updater.Release newer;
	int insetTop, insetBottom, keyboard;
	boolean loaded;
	Player.Listener mine;

	void onLoaded() { loaded = true; insets(); }

	@SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
	@Override protected void onCreate(Bundle saved) {
		super.onCreate(saved);
		getWindow().setStatusBarColor(Color.TRANSPARENT);
		getWindow().setNavigationBarColor(Color.TRANSPARENT);
		if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
		else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
		if (Build.VERSION.SDK_INT >= 29) { getWindow().setNavigationBarContrastEnforced(false); getWindow().setStatusBarContrastEnforced(false); }

		// ask for the screen's fastest refresh (120 Hz where there is one); the phone still decides, for example when saving power
		if (Build.VERSION.SDK_INT >= 30 && getDisplay() != null) {
			android.view.Display.Mode now = getDisplay().getMode(), best = now;
			for (android.view.Display.Mode x : getDisplay().getSupportedModes()) if (x.getPhysicalWidth() == now.getPhysicalWidth() && x.getPhysicalHeight() == now.getPhysicalHeight() && x.getRefreshRate() > best.getRefreshRate()) best = x;
			android.view.WindowManager.LayoutParams p = getWindow().getAttributes(); p.preferredDisplayModeId = best.getModeId(); getWindow().setAttributes(p);
		}

		makePage();

		mine = json -> runOnUiThread(() -> js("window.SA_state&&SA_state(" + json + ")"));
		Player.listener = mine;
		AutoSync.onOpen(this);
		Ops.flush(this);
	}

	@SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
	void makePage() {
		web = new WebView(this);
		web.setBackgroundColor(Color.parseColor("#12151D"));
		WebSettings s = web.getSettings();
		s.setJavaScriptEnabled(true);
		s.setDomStorageEnabled(true);
		s.setMediaPlaybackRequiresUserGesture(false);
		s.setTextZoom(100);
		Web w = new Web(this);
		web.setWebViewClient(w);
		web.setWebChromeClient(new WebChromeClient());
		web.addJavascriptInterface(w.new Bridge(), "SA");
		web.setOnApplyWindowInsetsListener((v, in) -> {
			float d = getResources().getDisplayMetrics().density;
			if (Build.VERSION.SDK_INT >= 30) {
				android.graphics.Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
				insetTop = Math.round(b.top / d); insetBottom = Math.round(b.bottom / d);
				android.graphics.Insets k = in.getInsets(WindowInsets.Type.ime());
				keyboard = Math.round(k.bottom / d);
			} else { insetTop = Math.round(in.getSystemWindowInsetTop() / d); insetBottom = Math.round(in.getSystemWindowInsetBottom() / d); }
			insets();
			return in;
		});
		setContentView(web);
		web.loadUrl("https://" + Web.HOST + "/");
	}

	/** The page's process was ended by Android: a new page, now or when the app is next on the screen. The music goes on. */
	void pageGone(WebView v) {
		if (v != web) return; web = null; loaded = false;
		if (v.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) v.getParent()).removeView(v);
		v.destroy(); if (Player.watched) makePage();
	}

	@Override protected void onStart() {
		super.onStart(); Player.watched = true;
		if (web == null) makePage(); else web.onResume();
		if (Player.self != null) Player.self.state();
	}
	@Override protected void onStop() { Player.watched = false; if (web != null) web.onPause(); super.onStop(); }

	void insets() { if (loaded) js("window.SA_insets&&SA_insets(" + insetTop + "," + insetBottom + "," + keyboard + ")"); }

	volatile boolean remote;
	@Override public boolean dispatchKeyEvent(android.view.KeyEvent e) {
		int k = e.getKeyCode();
		if (remote && (k == android.view.KeyEvent.KEYCODE_VOLUME_UP || k == android.view.KeyEvent.KEYCODE_VOLUME_DOWN)) {
			if (e.getAction() == android.view.KeyEvent.ACTION_DOWN) js("window.SA_vol&&SA_vol(" + (k == android.view.KeyEvent.KEYCODE_VOLUME_UP ? 1 : -1) + ")");
			return true;
		}
		return super.dispatchKeyEvent(e);
	}

	void js(String code) { if (web != null) web.evaluateJavascript(code, null); }

	/** Answers a request made with SA.run(id, …). */
	void done(String id, boolean ok, String result) {
		runOnUiThread(() -> js("window.SA_done&&SA_done(" + JSONObject.quote(id) + "," + ok + "," + (result == null ? "null" : result) + ")"));
	}
	void event(String name, String json) { runOnUiThread(() -> js("window.SA_ev&&SA_ev(" + JSONObject.quote(name) + "," + json + ")")); }

	@Override protected void onResume() {
		super.onResume();
		if (loaded) js("window.SA_resume&&SA_resume()");
	}

	@Override public void onBackPressed() {
		if (web == null) { super.onBackPressed(); return; }
		web.evaluateJavascript("window.SA_back?SA_back():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
	}

	void moveTaskToBack() { moveTaskToBack(true); }

	@Override protected void onDestroy() {
		if (Player.listener == mine) Player.listener = null;
		if (web != null) { web.destroy(); web = null; }
		super.onDestroy();
	}
}
