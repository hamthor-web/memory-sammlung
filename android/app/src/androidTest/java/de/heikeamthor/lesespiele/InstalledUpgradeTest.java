package de.heikeamthor.lesespiele;

import android.graphics.Bitmap;
import android.content.pm.ActivityInfo;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class InstalledUpgradeTest {
    private String js(ActivityScenario<MainActivity> a, String script) throws Exception {
        CountDownLatch latch = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        a.onActivity(activity -> activity.getBridge().getWebView().evaluateJavascript(script, value -> {
            result.set(value); latch.countDown();
        }));
        assertTrue("WebView JS timed out", latch.await(10, TimeUnit.SECONDS));
        return result.get();
    }
    private void waitFor(ActivityScenario<MainActivity> a, String expression) throws Exception {
        long end = SystemClock.elapsedRealtime() + 45000;
        while (SystemClock.elapsedRealtime() < end) {
            if ("true".equals(js(a, expression))) return;
            SystemClock.sleep(250);
        }
        fail("WebView condition not met: " + expression + " URL " + js(a, "location.href"));
    }
    private void gotoPage(ActivityScenario<MainActivity> a, String path) throws Exception {
        waitFor(a, "location.origin==='https://localhost' && document.readyState==='complete'");
        js(a, "location.href=new URL(" + org.json.JSONObject.quote(path) + ",location.origin).href");
        waitFor(a, "location.pathname===" + org.json.JSONObject.quote(path.split("[?]")[0]) +
                " && document.readyState==='complete' && !!window.CollectionSession && !!window.CollectionNative");
    }
    private void click(ActivityScenario<MainActivity> a, String selector) throws Exception {
        String q = org.json.JSONObject.quote(selector);
        waitFor(a, "!!document.querySelector("+q+")");
        js(a, "document.querySelector("+q+").click()");
    }
    private void screenshot(ActivityScenario<MainActivity> a, String name) throws Exception {
        SystemClock.sleep(600);
        Bitmap bmp = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        File file = new File(InstrumentationRegistry.getInstrumentation().getTargetContext().getFilesDir(),name+".png");
        try (FileOutputStream stream = new FileOutputStream(file)) { assertTrue(bmp.compress(Bitmap.CompressFormat.PNG,100,stream)); }
        bmp.recycle();
    }
    private void resume(ActivityScenario<MainActivity> a) throws Exception {
        waitFor(a, "!!document.querySelector('#collectionDialog[open]')");
        js(a,"[...document.querySelectorAll('#collectionDialog button')].find(x=>x.textContent==='Weiterspielen').click()");
        waitFor(a,"document.querySelectorAll('#syn-board .tile.found').length===2");
    }
    @Test public void prepareLegacy() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            js(a,"localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa94',profiles:[{id:'qa94',name:'QA Android',level:1,count:6}]}));localStorage.setItem('qa94-update-marker','preserve-me')");
            gotoPage(a,"/synonymmemory/index.html");
            click(a,"[data-mode='2']");
            js(a,"document.querySelector('#syn-name2').value='Ben'");
            click(a,"#syn-start");
            waitFor(a,"document.querySelectorAll('#syn-board .tile').length===12");
            gotoPage(a,"/index.html?menu=1");
            waitFor(a,"!!CollectionSession.progress.loadRound('qa94','synonymmemory')");
            js(a,"(()=>{const s=CollectionSession.progress.loadRound('qa94','synonymmemory');s.found=[s.deck[0].id];s.open=[];s.phase='picking';s.scores=[1,0];return CollectionSession.progress.saveRound('qa94','synonymmemory',s)})()");
            gotoPage(a,"/synonymmemory/index.html");resume(a);
            waitFor(a,"[...document.querySelectorAll('#syn-board .tile.found')].every(x=>x.textContent.trim()==='✓')");
            screenshot(a,"legacy-found");
        }
    }
    @Test public void verifyUpdated() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            assertEquals("\"preserve-me\"",js(a,"localStorage.getItem('qa94-update-marker')"));
            waitFor(a,"CollectionSession.profile()?.id==='qa94' && CollectionSession.progress.loadRound('qa94','synonymmemory')?.found.length===1");
            gotoPage(a,"/synonymmemory/index.html");resume(a);
            waitFor(a,"[...document.querySelectorAll('#syn-board .tile.found')].every(x=>x.disabled && x.querySelector('.found-image')?.naturalWidth>0 && x.querySelector('.found-label')?.textContent.length>0 && getComputedStyle(x.querySelector('.found-image')).filter==='grayscale(1)' && getComputedStyle(x).backgroundColor==='rgb(229, 229, 224)')");
            assertEquals("true",js(a,"[...document.querySelectorAll('#syn-board .tile:not(.found)')].every(x=>getComputedStyle(x).backgroundImage!=='none')"));
            assertEquals("true",js(a,"[...document.styleSheets].some(x=>x.href?.endsWith('/collection-consistency.css'))"));
            screenshot(a,"updated-synonym-portrait");
            a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
            waitFor(a,"innerWidth>innerHeight");
            screenshot(a,"updated-synonym-landscape");
            a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            waitFor(a,"innerWidth<innerHeight");
            String[] paths={"/eigenschaften.html","/wortmemory/index.html","/synonymmemory/index.html","/prototypen/begleiter-memory/index.html"};
            String[] buttons={"#startGame","#startWordMemory","#syn-start","#setup #start"};
            for(int i=0;i<paths.length;i++){
                gotoPage(a,paths[i]);
                js(a,"[...document.querySelectorAll('#collectionDialog button')].find(x=>x.textContent==='Weiterspielen')?.click()");
                if(i==2){waitFor(a,"document.querySelectorAll('#syn-board .found-image').length===2");}
                else waitFor(a,"document.querySelector("+org.json.JSONObject.quote(buttons[i])+")?.classList.contains('memory-primary')");
                waitFor(a,"[...document.styleSheets].some(x=>x.href?.endsWith('/collection-consistency.css')) && document.fonts.check('700 24px Andika')");
                screenshot(a,"updated-game-"+i+"-portrait");
            }
        }
    }
}
