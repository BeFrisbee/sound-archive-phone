package com.bear.soundarchive;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.io.File;

/**
 * The home-screen widget (2x2): the playing song's cover and name, nothing else on it.
 * Touching the left, the middle or the right of the cover: the song before, play / pause, the next song. The name opens the app.
 */
public class Widget extends AppWidgetProvider {
	private static final int PX = 420;
	private static volatile String shown = "";

	@Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
		PendingResult r = goAsync();   // a picture is read, which must not hold up the phone
		App.IO.execute(() -> { try { shown = ""; draw(c.getApplicationContext()); } finally { r.finish(); } });
	}

	/** The song or its cover may have changed. */
	static void refresh(Context c) {
		Context app = c.getApplicationContext(); int[] ids = AppWidgetManager.getInstance(app).getAppWidgetIds(new ComponentName(app, Widget.class));
		if (ids != null && ids.length > 0) App.IO.execute(() -> draw(app));
	}

	private static synchronized void draw(Context c) {
		try {
			Player on = Player.self; JSONObject item = on != null && on.box ? on.open(on.cur()) : new JSONObject(Player.saved(c)).optJSONObject("item"); File f = item == null ? null : Art.here(c, item);
			if (item != null && item.optString("k").isEmpty()) f = null;
			String now = item == null ? "none" : item.optString("k") + "|" + item.optString("t") + "|" + item.optString("ar") + "|" + item.optString("al") + "|" + (f == null ? "" : f.getPath() + f.lastModified());
			if (now.equals(shown)) return;
			RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
			PendingIntent open = PendingIntent.getActivity(c, 20, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
			v.setOnClickPendingIntent(R.id.w_name, open);
			if (item == null) {   // nothing to play yet: everything opens the app
				v.setTextViewText(R.id.w_title, "사운드 아카이브"); v.setTextViewText(R.id.w_sub, "눌러서 열기"); v.setImageViewResource(R.id.w_cover, R.mipmap.ic_launcher);
				for (int id : new int[]{R.id.w_prev, R.id.w_play, R.id.w_next}) v.setOnClickPendingIntent(id, open);
			} else {
				String ar = item.optString("ar"), al = item.optString("al");
				v.setTextViewText(R.id.w_title, item.optString("t")); v.setTextViewText(R.id.w_sub, ar + (ar.isEmpty() || al.isEmpty() ? "" : " - ") + al);
				Bitmap b = f == null ? null : round(Art.read(f, PX));
				if (b != null) v.setImageViewBitmap(R.id.w_cover, b); else v.setImageViewResource(R.id.w_cover, R.mipmap.ic_launcher);
				v.setOnClickPendingIntent(R.id.w_prev, act(c, "prev", 21)); v.setOnClickPendingIntent(R.id.w_play, act(c, "toggle", 22)); v.setOnClickPendingIntent(R.id.w_next, act(c, "next", 23));
				if (f == null && !item.optString("k").isEmpty()) Art.fetch(c, item, () -> draw(c));
			}
			AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, Widget.class), v); shown = now;
		} catch (Exception ignored) {}
	}

	/** The player's service may have ended long ago: "wake" starts it and goes on from the song and the place kept. */
	private static PendingIntent act(Context c, String what, int code) {
		return PendingIntent.getForegroundService(c, code, new Intent(c, Player.class).setAction("wake").putExtra("arg", what), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
	}

	/** The middle square with rounded corners. */
	private static Bitmap round(Bitmap b) {
		if (b == null) return null;
		int s = Math.min(b.getWidth(), b.getHeight()); float k = PX / (float) s;
		Matrix m = new Matrix(); m.setTranslate(-(b.getWidth() - s) / 2f, -(b.getHeight() - s) / 2f); m.postScale(k, k);
		BitmapShader sh = new BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); sh.setLocalMatrix(m);
		Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG); p.setShader(sh);
		Bitmap out = Bitmap.createBitmap(PX, PX, Bitmap.Config.ARGB_8888); new Canvas(out).drawRoundRect(0, 0, PX, PX, PX / 14f, PX / 14f, p); return out;
	}
}
