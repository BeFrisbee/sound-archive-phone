package com.bear.soundarchive;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.widget.Toast;

/** The system installer reports here: first it asks for the person's confirmation, then it says how the install went. */
public class InstallResult extends BroadcastReceiver {
	@Override
	public void onReceive(Context ctx, Intent i) {
		int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
		if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
			Intent confirm = i.getParcelableExtra(Intent.EXTRA_INTENT);
			if (confirm != null) {
				confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
				ctx.startActivity(confirm);
			}
			return;
		}
		if (status == PackageInstaller.STATUS_SUCCESS) {
			Toast.makeText(ctx, "업데이트했어요", Toast.LENGTH_SHORT).show();
		} else {
			String msg = i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
			Toast.makeText(ctx, "업데이트하지 못했어요" + (msg != null ? ": " + msg : ""), Toast.LENGTH_LONG).show();
		}
	}
}
