package net.jackai.kidstyping;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true); // progress is kept in localStorage
        web.getSettings().setMediaPlaybackRequiresUserGesture(false); // key sounds must play at once
        web.setBackgroundColor(0xFF141A33);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        web.requestFocus();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("goBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }
}
