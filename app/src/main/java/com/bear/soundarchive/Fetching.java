package com.bear.soundarchive;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

/** Keeps the phone from stopping a download when the app leaves the screen or the screen goes off; shows how far it is. */
public class Fetching extends Service {
	static final String CH = "fetch"; static final int NOTE = 2;
	private static final Handler H = new Handler(Looper.getMainLooper());
	private static volatile boolean active; private static volatile String title = "", text = ""; private static volatile int per; private static Fetching self; private static long told;
	private boolean up; private PowerManager.WakeLock wake; private WifiManager.WifiLock wifi;

	static void begin(Context c, String name) {
		active = true; title = name.isEmpty() ? "음악 받는 중" : "「" + name + "」 받는 중"; text = ""; per = 0;
		try { c.startForegroundService(new Intent(c, Fetching.class)); } catch (Exception ignored) {}   // without it the download still runs while the app is open
	}
	static void at(long done, long total, int file, int files) {
		long now = System.currentTimeMillis(); if (now - told < 1000) return; told = now;
		per = total > 0 ? (int) (done * 100 / total) : 0; text = file + "/" + files + " · " + per + "%";
		H.post(() -> { if (self != null && self.up) try { ((NotificationManager) self.getSystemService(NOTIFICATION_SERVICE)).notify(NOTE, self.build()); } catch (Exception ignored) {} });
	}
	static void end() { active = false; H.post(() -> { if (self != null && self.up && !active) self.finish(); }); }

	@Override public IBinder onBind(Intent i) { return null; }
	@Override public void onCreate() {
		super.onCreate(); self = this;
		NotificationChannel ch = new NotificationChannel(CH, "음악 받기", NotificationManager.IMPORTANCE_LOW); ch.setShowBadge(false);
		((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
	}
	@Override public int onStartCommand(Intent i, int flags, int id) {
		try {
			if (Build.VERSION.SDK_INT >= 29) startForeground(NOTE, build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(NOTE, build());
		} catch (Exception ignored) {}
		up = true; if (!active) { finish(); return START_NOT_STICKY; }
		if (wake == null) try {
			wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sa:fetch"); wake.acquire(3 * 60 * 60 * 1000L);
			wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "sa:fetch"); wifi.acquire();
		} catch (Exception ignored) {}
		return START_NOT_STICKY;
	}
	private Notification build() {
		return new Notification.Builder(this, CH).setSmallIcon(R.drawable.ic_note).setContentTitle(title).setContentText(text).setProgress(100, per, per == 0).setOngoing(true).setOnlyAlertOnce(true)
				.setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)).build();
	}
	private void finish() { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }
	@Override public void onTimeout(int id, int type) { finish(); }   // Android 15 allows six hours a day
	@Override public void onDestroy() {
		if (self == this) self = null;
		try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) {}
		try { if (wifi != null && wifi.isHeld()) wifi.release(); } catch (Exception ignored) {}
		super.onDestroy();
	}
}
