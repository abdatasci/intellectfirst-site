// The phone's own features. In a normal browser (tests) each one quietly does nothing.
import { Capacitor } from '@capacitor/core'; import { App } from '@capacitor/app'; import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'; import { LocalNotifications } from '@capacitor/local-notifications'; import { Preferences } from '@capacitor/preferences'; import { SplashScreen } from '@capacitor/splash-screen';
export const native = Capacitor.isNativePlatform();
const quiet = f => { try { const p = f(); return p && p.catch ? p.catch(() => null) : Promise.resolve(p); } catch { return Promise.resolve(null); } };
export const buzz = kind => { try { if (JSON.parse(localStorage.getItem('ifg.v1') || '{}').haptics === false) return; } catch {} if (native) quiet(() => kind === 'tap' ? Haptics.impact({ style: ImpactStyle.Light }) : Haptics.notification({ type: kind === 'good' ? NotificationType.Success : NotificationType.Warning })); };
export const ready = () => native && quiet(() => SplashScreen.hide());
/* Saved games: the pages keep them in the web view's storage. A copy goes to the app's own storage (UserDefaults), because iOS may clear
   the web view's when space runs out. It is put back only when the web view's storage is empty. */
export const keep = () => native ? quiet(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return Preferences.set({ key: 'saves', value: JSON.stringify(o) }); }) : Promise.resolve();
export async function restore() { if (!native || localStorage.length) return; const r = await quiet(() => Preferences.get({ key: 'saves' })); try { for (const [k, v] of Object.entries(JSON.parse(r?.value || '{}'))) localStorage.setItem(k, v); } catch {} }
export async function erase() { localStorage.clear(); if (native) { await quiet(() => Preferences.clear()); if (__DEMO__) await alertsOff(); } }
// 'start' is only ever set by test/simulator.sh, as a launch argument: iOS asks a person to confirm a link, and nobody is there to tap.
export const onLink = f => native && quiet(async () => { await App.addListener('appUrlOpen', e => f(e.url)); if (__DEMO__) await LocalNotifications.addListener('localNotificationActionPerformed', e => { const u = e.notification?.extra?.url; if (u) f(u); }); const u = (await App.getLaunchUrl())?.url || (await quiet(() => Preferences.get({ key: 'start' })))?.value; if (u && sessionStorage.getItem('ifg.launch') !== u) { sessionStorage.setItem('ifg.launch', u); f(u); } });
/* Alerts are asked for only after the person switches them on. Nothing in the app needs them. */
export async function alertsOn() { if (!native) return true; const r = await quiet(() => LocalNotifications.requestPermissions()); return r?.display === 'granted'; }
export async function alertsOff() { if (!native) return; const p = await quiet(() => LocalNotifications.getPending()); if (p?.notifications?.length) await quiet(() => LocalNotifications.cancel({ notifications: p.notifications.map(n => ({ id: n.id })) })); }
export async function alertIn(ms, title, body, url) { if (!native) return false; const r = await quiet(() => LocalNotifications.schedule({ notifications: [{ id: 1 + Date.now() % 1e6, title, body, extra: { url }, schedule: { at: new Date(Date.now() + ms) } }] })); return !!r; }
