package com.bear.soundarchive;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Poweramp sync on its own: when the app opens and every 3 hours on Wi-Fi.
 * When both sides changed the same song's stars, it does nothing and leaves the choice to the person (설정 → 고를 것이 있어요).
 */
public class AutoSync extends JobService {
	static final int JOB = 7;
	static final long EVERY = 3 * 60 * 60 * 1000L;

	@Override public boolean onStartJob(JobParameters params) {
		App.IO.execute(() -> { try { run(this); } catch (Exception ignored) {} jobFinished(params, false); });
		return true;
	}
	@Override public boolean onStopJob(JobParameters params) { return true; }

	static void schedule(Context c, boolean on) {
		JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
		if (js == null) return;
		if (!on) { js.cancel(JOB); return; }
		JobInfo job = new JobInfo.Builder(JOB, new ComponentName(c, AutoSync.class))
				.setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
				.setPeriodic(EVERY)
				.setPersisted(true)
				.build();
		js.schedule(job);
	}

	/** Called when the app opens: syncs when it is on and the last sync is old enough. */
	static void onOpen(Context c) {
		if (!App.prefs(c).getBoolean("autoSync", false)) return;
		if (System.currentTimeMillis() - App.prefs(c).getLong("lastSync", 0) < 30 * 60 * 1000L) return;
		App.IO.execute(() -> { try { run(c); } catch (Exception ignored) {} });
	}

	static synchronized void run(Context c) throws Exception {
		if (!App.configured(c) || !Pa.installed(c)) return;
		Sync s = new Sync(c, App.net(c));
		JSONObject plan = s.ask();
		JSONArray cf = plan.optJSONArray("conflicts");
		if (cf != null && cf.length() > 0) { App.prefs(c).edit().putBoolean("syncWaiting", true).apply(); return; }
		JSONObject r = s.finish(new JSONObject());
		done(c, r.optJSONObject("summary"));
	}

	static void done(Context c, JSONObject sm) {
		String t = "바뀐 것 없음";
		if (sm != null) {
			int stars = sm.optInt("toPcRatings") + sm.optInt("toPhoneRatings") + sm.optInt("conflicts"), plays = sm.optInt("toPcPlays"), lists = sm.optInt("lists");
			if (stars + plays + lists > 0) t = "별점 " + stars + "곡 · Poweramp에서 들은 " + plays + "회" + (lists > 0 ? " · 재생목록 " + lists + "개" : "");
		}
		App.prefs(c).edit().putLong("lastSync", System.currentTimeMillis()).putString("lastSyncText", t).putBoolean("syncWaiting", false).apply();
	}
}
