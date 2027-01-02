package de.heikeamthor.lesespiele;

import android.os.SystemClock;
import android.content.pm.ActivityInfo;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class KennenlernenTest {
 private String js(ActivityScenario<MainActivity> a,String s)throws Exception{
  CountDownLatch l=new CountDownLatch(1);AtomicReference<String> r=new AtomicReference<>();
  a.onActivity(x->x.getBridge().getWebView().evaluateJavascript(s,v->{r.set(v);l.countDown();}));
  assertTrue(l.await(10,TimeUnit.SECONDS));return r.get();
 }
 private void waitFor(ActivityScenario<MainActivity>a,String s)throws Exception{
  long end=SystemClock.elapsedRealtime()+90000;
  while(SystemClock.elapsedRealtime()<end){if("true".equals(js(a,s)))return;SystemClock.sleep(200);}fail("WebView: "+s+" at "+js(a,"location.href"));
 }
 private void go(ActivityScenario<MainActivity>a,String path)throws Exception{
  js(a,"location.href="+org.json.JSONObject.quote("https://localhost/"+path));
  waitFor(a,"location.pathname==="+org.json.JSONObject.quote("/"+path.split("[?]")[0])+"&&document.readyState==='complete'&&!!window.MemoryEdition&&!!window.CollectionSession");
 }
 @Test public void offlineFourGamesAndResume()throws Exception{
  assertEquals("de.heikeamthor.memoriesammlung.kennenlernen.test",InstrumentationRegistry.getInstrumentation().getTargetContext().getPackageName());
  try(ActivityScenario<MainActivity>a=ActivityScenario.launch(MainActivity.class)){
   waitFor(a,"!!window.MemoryEdition&&!!window.CollectionSession&&document.readyState==='complete'");
   js(a,"localStorage.setItem('kennenlernen-fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa',profiles:[{id:'qa',name:'Android QA',level:3,count:18},{id:'qb',name:'Zweitprofil',level:1,count:6}]}))");
   go(a,"eigenschaften.html");js(a,"document.getElementById('startGame').click()");waitFor(a,"document.querySelectorAll('#cards .card').length===6");assertEquals("1",js(a,"level"));
   go(a,"wortmemory/index.html");js(a,"document.getElementById('startWordMemory').click()");waitFor(a,"document.querySelectorAll('#grid .card').length===6");assertEquals("1",js(a,"playerMode"));
   go(a,"synonymmemory/index.html");js(a,"document.getElementById('syn-start').click()");waitFor(a,"document.querySelectorAll('#syn-board .tile').length===6");
   go(a,"prototypen/begleiter-memory/index.html");js(a,"document.getElementById('start').click();document.getElementById('ready').click()");waitFor(a,"game.phase==='search'&&game.cards.length===4");assertEquals("\"memory\"",js(a,"game.visibility"));
   String cards=js(a,"JSON.stringify(game.cards)");go(a,"index.html?menu=1");go(a,"prototypen/begleiter-memory/index.html");js(a,"document.getElementById('resume').click()");assertEquals(cards,js(a,"JSON.stringify(game.cards)"));
   js(a,"game.perfect=false");
   for(int i=0;i<4;i++){js(a,"chooseCard(game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));document.getElementById('next').click()");}
   waitFor(a,"game.phase==='finish'&&progressStage('maschine')===1");
   assertEquals("true",js(a,"!!CollectionNative&&game.mode===1&&game.count===4&&game.variant==='articles'"));
   a.onActivity(x->x.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));SystemClock.sleep(1000);
   waitFor(a,"document.readyState==='complete'&&!!window.MemoryEdition");
   go(a,"index.html?menu=1");assertEquals("2",js(a,"MemoryProfiles.createStore(localStorage).list().length"));
   assertEquals("null",js(a,"localStorage.getItem('fuehlmemory-profiles-v1')"));
  }
 }
}
