package oyun.tosla.arena;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/**
 * Tosla Arena'nın telefon kabuğu: oyunu her açılışta kendi adresinden yükler, bu yüzden oyun güncellenince uygulama da güncel olur.
 * Kayıt (altın, karakterler) uygulamanın kendi deposunda durur. Oyunun içindeki karşılıkları: geriTus() ve Uyg (dokun.js).
 */
public class Oyun extends Activity {
    static final String SUNUCU = "demirbassamettaha-ux.github.io", YOL = "/tosla-arena/", ADRES = "https://" + SUNUCU + YOL;
    static final int ZEMIN = Color.rgb(22, 10, 53);
    static final long YAVAS = 15000;

    FrameLayout kap;
    WebView web;
    LinearLayout perde;
    TextView yazi;
    Button dene;
    boolean hata, acildi;
    int sira;
    long geri = -10000;
    ConnectivityManager.NetworkCallback ag;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window p = getWindow();
        p.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams l = p.getAttributes();
            l.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            p.setAttributes(l);
        }
        kap = new FrameLayout(this);
        kap.setBackgroundColor(ZEMIN);
        setContentView(kap);
        perdeKur();
        webKur();
        yukle();
        ag = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network n) {
                runOnUiThread(new Runnable() { @Override public void run() { if (hata) yukle(); } });
            }
        };
        ((ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE)).registerDefaultNetworkCallback(ag);
    }

    /** Yüklenirken ve internet yokken görünen ekran. */
    void perdeKur() {
        float d = getResources().getDisplayMetrics().density;
        perde = new LinearLayout(this);
        perde.setOrientation(LinearLayout.VERTICAL);
        perde.setGravity(Gravity.CENTER);
        perde.setBackgroundColor(ZEMIN);
        perde.setClickable(true);
        ImageView r = new ImageView(this);
        r.setImageResource(R.drawable.acilis);
        perde.addView(r, new LinearLayout.LayoutParams((int) (150 * d), (int) (150 * d)));
        yazi = new TextView(this);
        yazi.setTextColor(Color.WHITE);
        yazi.setTextSize(18);
        yazi.setGravity(Gravity.CENTER);
        yazi.setTypeface(Typeface.create("sans-serif-condensed", Typeface.BOLD));
        yazi.setPadding((int) (24 * d), (int) (14 * d), (int) (24 * d), (int) (14 * d));
        perde.addView(yazi, new LinearLayout.LayoutParams(-2, -2));
        dene = new Button(this);
        dene.setText("Tekrar dene");
        dene.setAllCaps(false);
        dene.setTextSize(18);
        dene.setTextColor(Color.rgb(74, 30, 2));
        dene.setTypeface(yazi.getTypeface());
        GradientDrawable z = new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[]{Color.rgb(255, 224, 102), Color.rgb(255, 171, 28)});
        z.setCornerRadius(14 * d);
        dene.setBackground(z);
        dene.setPadding((int) (28 * d), 0, (int) (28 * d), 0);
        dene.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { yukle(); } });
        perde.addView(dene, new LinearLayout.LayoutParams(-2, (int) (52 * d)));
        kap.addView(perde, new FrameLayout.LayoutParams(-1, -1));
    }

    void webKur() {
        web = new WebView(this);
        web.setBackgroundColor(ZEMIN);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        if (Build.VERSION.SDK_INT >= 29) web.setForceDarkAllowed(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // telefonun yazı boyu ayarı oyunun düzenini bozmasın
        s.setSupportZoom(false);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " ToslaApp/1");
        web.addJavascriptInterface(new Uyg(), "Uyg");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl();
                if (bizim(u)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (RuntimeException e) { /* açacak uygulama yok */ }
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String u) { if (!hata) perdeKapat(); }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest q, WebResourceError e) { if (q.isForMainFrame()) hataGoster("İnternet bağlantısı yok.\nBağlanınca oyun kendiliğinden açılır."); }

            @Override
            public void onReceivedHttpError(WebView v, WebResourceRequest q, WebResourceResponse r) { if (q.isForMainFrame()) hataGoster("Oyun şu an açılamadı. Birazdan tekrar dene."); }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail r) { // telefon belleği boşaltınca oyun baştan açılır
                kap.removeView(web);
                web.destroy();
                webKur();
                yukle();
                return true;
            }
        });
        kap.addView(web, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    static boolean bizim(Uri u) { return "https".equals(u.getScheme()) && SUNUCU.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(YOL); }

    void yukle() {
        hata = false;
        acildi = false;
        final int n = ++sira;
        yazi.setText("Yükleniyor…");
        dene.setVisibility(View.INVISIBLE);
        perde.animate().cancel();
        perde.setAlpha(1);
        perde.setVisibility(View.VISIBLE);
        web.loadUrl(ADRES);
        kap.postDelayed(new Runnable() {
            @Override
            public void run() {
                if (n != sira || acildi || hata) return;
                yazi.setText("Bağlantı yavaş, oyun hâlâ yükleniyor…");
                dene.setVisibility(View.VISIBLE);
            }
        }, YAVAS);
    }

    void hataGoster(String s) {
        hata = true;
        acildi = false;
        yazi.setText(s);
        dene.setVisibility(View.VISIBLE);
        perde.animate().cancel();
        perde.setAlpha(1);
        perde.setVisibility(View.VISIBLE);
    }

    void perdeKapat() {
        if (acildi) return;
        acildi = true;
        web.requestFocus();
        perde.animate().alpha(0).setStartDelay(250).setDuration(250);
        kap.postDelayed(new Runnable() { @Override public void run() { if (acildi) perde.setVisibility(View.GONE); } }, 550); // animasyon kapalı telefonda da kalkar
    }

    /** Oyunun çağırabildiği işler. */
    class Uyg {
        @JavascriptInterface
        public void kopya(final String s) {
            runOnUiThread(new Runnable() { @Override public void run() { ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Tosla Arena", s)); } });
        }
    }

    /** Geri tuşu oyunun içinde bir adım geri gider; ana ekranda iki kez basınca uygulamadan çıkar. */
    @Override
    public void onBackPressed() {
        if (!acildi) { finish(); return; }
        web.evaluateJavascript("window.geriTus?geriTus():1", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String s) { if (!"0".equals(s)) cikis(); }
        });
    }

    void cikis() {
        long t = SystemClock.uptimeMillis();
        if (t - geri < 2500) { finish(); return; }
        geri = t;
        Toast.makeText(this, "Çıkmak için bir daha bas", Toast.LENGTH_SHORT).show();
    }

    void tamEkran() {
        View d = getWindow().getDecorView();
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = d.getWindowInsetsController();
            if (c == null) return;
            c.hide(WindowInsets.Type.systemBars());
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        } else {
            d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean var) { super.onWindowFocusChanged(var); if (var) tamEkran(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); tamEkran(); if (hata) yukle(); }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }

    @Override
    protected void onDestroy() {
        ((ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE)).unregisterNetworkCallback(ag);
        sira++;
        kap.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
