package com.bear.soundarchive;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.MediaController;
import android.widget.ProgressBar;
import android.widget.Toast;
import android.widget.VideoView;
import java.io.File;
import java.util.HashMap;
import java.util.Map;

/** A video of 서랍 on the whole screen: from the phone when it is here, else straight from the PC. */
public class VideoActivity extends Activity {
	private VideoView v; private int at; private boolean on = true;

	@Override protected void onCreate(Bundle saved) {
		super.onCreate(saved);
		getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
		String p = getIntent().getStringExtra("p"); if (p == null) { finish(); return; }
		if (saved != null) at = saved.getInt("at");
		if (Player.self != null) Player.send(this, "pause", null);
		FrameLayout f = new FrameLayout(this); f.setBackgroundColor(Color.BLACK);
		v = new VideoView(this); f.addView(v, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));
		ProgressBar wait = new ProgressBar(this); f.addView(wait, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
		setContentView(f); full();
		MediaController c = new MediaController(this); c.setAnchorView(v); v.setMediaController(c);
		v.setOnPreparedListener(m -> { wait.setVisibility(View.GONE); if (at > 0) v.seekTo(at); if (on) v.start(); });
		v.setOnCompletionListener(m -> finish());
		v.setOnErrorListener((m, what, extra) -> { Toast.makeText(this, "이 동영상을 재생하지 못했어요. 폰이 지원하지 않는 형식이거나 PC와 연결이 끊겼을 수 있어요.", Toast.LENGTH_LONG).show(); finish(); return true; });
		File here = Box.file(Box.PRE + p);
		if (here.isFile()) { v.setVideoPath(here.getPath()); return; }
		if (!App.configured(this)) { finish(); return; }
		Net n = App.net(this); Map<String, String> h = new HashMap<>(); h.put("X-Code", n.code);
		v.setVideoURI(Uri.parse(n.base() + "/file?p=" + Web.enc(Box.PRE + p)), h);
	}
	private void full() {
		if (Build.VERSION.SDK_INT >= 30) { android.view.WindowInsetsController i = getWindow().getInsetsController(); if (i != null) { i.hide(android.view.WindowInsets.Type.systemBars()); i.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); } }
		else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
	}
	@Override protected void onPause() { super.onPause(); if (v != null) { at = v.getCurrentPosition(); on = v.isPlaying(); v.pause(); } }
	@Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putInt("at", at); }
}
