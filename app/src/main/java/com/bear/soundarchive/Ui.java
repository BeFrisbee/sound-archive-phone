package com.bear.soundarchive;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.text.InputType;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

/** The look of SOUND ARCHIVE on the phone: deep navy, soft cards, periwinkle accent. */
final class Ui {
	static final int BG = Color.rgb(12, 14, 21);
	static final int CARD = Color.rgb(21, 25, 35);
	static final int CARD_HI = Color.rgb(28, 33, 46);
	static final int LINE = Color.rgb(40, 46, 61);
	static final int INK = Color.rgb(238, 241, 247);
	static final int MUTED = Color.rgb(154, 162, 179);
	static final int DIM = Color.rgb(95, 103, 121);
	static final int ACC = Color.rgb(159, 180, 255);
	static final int ON_ACC = Color.rgb(16, 20, 42);
	static final int GOOD = Color.rgb(111, 211, 160);
	static final int WARN = Color.rgb(242, 193, 78);
	static final int BAD = Color.rgb(240, 124, 124);

	final Context c;
	Ui(Context c) { this.c = c; }

	int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.getResources().getDisplayMetrics())); }

	GradientDrawable round(int fill, float radius, int stroke) {
		GradientDrawable g = new GradientDrawable();
		g.setColor(fill); g.setCornerRadius(dp(radius));
		if (stroke != 0) g.setStroke(dp(1), stroke);
		return g;
	}

	LinearLayout col() { LinearLayout l = new LinearLayout(c); l.setOrientation(LinearLayout.VERTICAL); return l; }
	LinearLayout row() { LinearLayout l = new LinearLayout(c); l.setOrientation(LinearLayout.HORIZONTAL); l.setGravity(Gravity.CENTER_VERTICAL); return l; }

	LinearLayout card() {
		LinearLayout l = col();
		l.setBackground(round(CARD, 20, LINE));
		l.setPadding(dp(18), dp(16), dp(18), dp(18));
		return l;
	}

	LinearLayout.LayoutParams wide(int top) {
		LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
		p.topMargin = dp(top); return p;
	}

	TextView text(String s, float size, int color, boolean bold) {
		TextView t = new TextView(c);
		t.setText(s); t.setTextSize(size); t.setTextColor(color);
		if (bold) t.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
		t.setLineSpacing(0, 1.15f);
		return t;
	}

	TextView kicker(String s) {   // small letter-spaced label above a card title
		TextView t = text(s, 11.5f, MUTED, true);
		t.setLetterSpacing(0.14f);
		return t;
	}

	TextView button(String label, boolean primary) {
		TextView b = text(label, 15, primary ? ON_ACC : INK, true);
		b.setGravity(Gravity.CENTER);
		b.setPadding(dp(18), dp(13), dp(18), dp(13));
		GradientDrawable bg = round(primary ? ACC : CARD_HI, 14, primary ? 0 : LINE);
		b.setBackground(new RippleDrawable(ColorStateList.valueOf(primary ? 0x33101420 : 0x22FFFFFF), bg, null));
		b.setClickable(true); b.setFocusable(true);
		return b;
	}

	TextView chip(String label, boolean on) {
		TextView b = text(label, 13.5f, on ? ON_ACC : INK, true);
		b.setGravity(Gravity.CENTER);
		b.setPadding(dp(14), dp(8), dp(14), dp(8));
		b.setBackground(round(on ? ACC : CARD_HI, 99, on ? 0 : LINE));
		b.setClickable(true);
		return b;
	}

	EditText field(String hint, boolean number) {
		EditText e = new EditText(c);
		e.setHint(hint); e.setHintTextColor(DIM); e.setTextColor(INK); e.setTextSize(16);
		e.setSingleLine(true);
		e.setInputType(number ? InputType.TYPE_CLASS_NUMBER : InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
		e.setBackground(round(Color.rgb(15, 18, 26), 12, LINE));
		e.setPadding(dp(14), dp(12), dp(14), dp(12));
		return e;
	}

	ProgressBar bar() {
		ProgressBar p = new ProgressBar(c, null, android.R.attr.progressBarStyleHorizontal);
		p.setMax(1000); p.setProgressTintList(ColorStateList.valueOf(ACC));
		p.setProgressBackgroundTintList(ColorStateList.valueOf(LINE));
		return p;
	}

	View dot(int color) {
		View v = new View(c);
		v.setBackground(round(color, 99, 0));
		LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(dp(8), dp(8));
		p.rightMargin = dp(8); v.setLayoutParams(p);
		return v;
	}

	/** a label on the left, a value on the right */
	LinearLayout stat(String label, String value, int valueColor) {
		LinearLayout r = row();
		TextView l = text(label, 13.5f, MUTED, false);
		TextView v = text(value, 13.5f, valueColor, true);
		v.setGravity(Gravity.END);
		r.addView(l, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
		r.addView(v);
		r.setPadding(0, dp(4), 0, dp(4));
		return r;
	}
}
