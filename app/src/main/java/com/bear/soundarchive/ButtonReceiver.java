package com.bear.soundarchive;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.view.KeyEvent;

/** A button of the earphones, pressed while the player's service is not running: wakes it and goes on from where it was. */
public class ButtonReceiver extends BroadcastReceiver {
	@Override public void onReceive(Context c, Intent i) {
		if (!Intent.ACTION_MEDIA_BUTTON.equals(i.getAction())) return;
		KeyEvent k = i.getParcelableExtra(Intent.EXTRA_KEY_EVENT); if (k == null || k.getAction() != KeyEvent.ACTION_DOWN || k.getRepeatCount() > 0) return;
		String what;
		switch (k.getKeyCode()) {
			case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_HEADSETHOOK: what = "play"; break;
			case KeyEvent.KEYCODE_MEDIA_NEXT: what = "next"; break;
			case KeyEvent.KEYCODE_MEDIA_PREVIOUS: what = "prev"; break;
			default: return;
		}
		if (Player.self != null) return;   // it is running and hears the button itself
		try { c.startForegroundService(new Intent(c, Player.class).setAction("wake").putExtra("arg", what)); } catch (Exception ignored) {}
	}
}
