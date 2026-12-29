package com.bear.soundarchive;

import android.app.Application;

/** Runs before any screen, service or job: every part of the app then agrees on where the music is. */
public class Main extends Application {
	@Override public void onCreate() { super.onCreate(); Music.place = App.prefs(this).getString("place", "Music"); Box.home = new java.io.File(getFilesDir(), "box"); Box.load(this); }
}
