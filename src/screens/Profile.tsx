import { useState } from 'react'
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet, ActivityIndicator, KeyboardTypeOptions, Linking, Platform } from 'react-native'
import { cardShadow, FONT, type Palette } from '../theme'
import { useColors } from '../useColors'
import { Header, PrimaryButton } from '../ui'
import { useStore } from '../store'
import { useAuth } from '../auth'
import { computeStats } from '../streaks'
import { exportData } from '../export'
import { APP_VERSION } from '../version'

type Sub = 'main' | 'edit' | 'health' | 'notifications' | 'privacy' | 'changepw' | 'changeemail' | 'help'

function Toggle({ on, onPress }: { on: boolean; onPress: () => void }) {
  const C = useColors()
  return (
    <Pressable onPress={onPress} accessibilityRole="switch" accessibilityState={{ checked: on }}
      style={{ width: 46, height: 26, borderRadius: 13, padding: 3, justifyContent: 'center',
        backgroundColor: on ? C.primary : C.muted + '55', alignItems: on ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' }} />
    </Pressable>
  )
}

function SubHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const C = useColors()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
      <Pressable onPress={onBack} hitSlop={10}><Text style={{ color: C.primary, fontSize: 26 }}>‹</Text></Pressable>
      <Text style={{ fontFamily: FONT.display, fontSize: 25, color: C.forest }}>{title}</Text>
    </View>
  )
}

function Field({ label, value, onChangeText, keyboardType, placeholder, secureTextEntry, autoCapitalize }:
  { label: string; value: string; onChangeText: (t: string) => void; keyboardType?: KeyboardTypeOptions; placeholder?: string; secureTextEntry?: boolean; autoCapitalize?: 'none' | 'sentences' }) {
  const C = useColors()
  const s = makeStyles(C)
  return (
    <>
      <Text style={s.label}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} keyboardType={keyboardType}
        secureTextEntry={secureTextEntry} autoCapitalize={autoCapitalize}
        placeholder={placeholder} placeholderTextColor={C.muted} style={s.input} />
    </>
  )
}

export default function Profile() {
  const C = useColors()
  const s = makeStyles(C)
  const [sub, setSub] = useState<Sub>('main')

  const habits = useStore((st) => st.habits)
  const dark = useStore((st) => st.dark)
  const toggleDark = useStore((st) => st.toggleDark)
  const profileName = useStore((st) => st.profileName)
  const notificationsEnabled = useStore((st) => st.notificationsEnabled)
  const setNotificationsEnabled = useStore((st) => st.setNotificationsEnabled)
  const clearAll = useStore((st) => st.clearAll)
  const seedDemo = useStore((st) => st.seedDemo)
  const wipeLocal = useStore((st) => st.wipeLocal)
  const plus = useStore((st) => st.plus)
  const setPlus = useStore((st) => st.setPlus)
  const openPaywall = useStore((st) => st.openPaywall)
  const { user, signOut, configured, deleteAccount } = useAuth()

  const handleDeleteAccount = async () => {
    const res = await deleteAccount()
    if (res.error) return res
    wipeLocal()
    return {}
  }

  if (sub === 'edit') return <EditProfile onBack={() => setSub('main')} />
  if (sub === 'health') return <HealthScreen onBack={() => setSub('main')} />
  if (sub === 'notifications') {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        <SubHeader title="Notifications" onBack={() => setSub('main')} />
        <View style={[s.menu, s.menuRow]}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: C.ink, fontSize: 15, fontFamily: FONT.medium }}>Habit reminders</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Daily reminders for habits with a set time.</Text>
          </View>
          <Toggle on={notificationsEnabled} onPress={() => setNotificationsEnabled(!notificationsEnabled)} />
        </View>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 12, fontFamily: FONT.medium }}>
          Set each habit's reminder time when you add or edit it. Turning this off cancels all scheduled reminders.
        </Text>
      </ScrollView>
    )
  }
  if (sub === 'privacy') return <PrivacyScreen onBack={() => setSub('main')} onClear={clearAll} onSeed={seedDemo} onDeleteAccount={handleDeleteAccount} hasAccount={!!user} configured={configured} />
  if (sub === 'help') return <HelpScreen onBack={() => setSub('main')} />
  if (sub === 'changepw') return <ChangePassword onBack={() => setSub('main')} />
  if (sub === 'changeemail') return <ChangeEmail onBack={() => setSub('main')} />

  // MAIN
  const totalCheckins = habits.reduce((a, h) => a + computeStats(h.history, h.frequency).completedCount, 0)
  const since = habits.reduce<string | null>((min, h) => (!min || h.createdAt < min ? h.createdAt : min), null)
  const displayName = profileName || (user?.email ? user.email.split('@')[0] : 'Guest')
  const statusLine = user?.email ?? (configured ? 'Not signed in' : 'Demo mode · backend not connected')
  const menu: { label: string; go: Sub }[] = [
    { label: 'Edit profile', go: 'edit' },
    { label: 'Health profile', go: 'health' },
    { label: 'Notifications', go: 'notifications' },
    ...(user ? ([{ label: 'Change password', go: 'changepw' }, { label: 'Change email', go: 'changeemail' }] as { label: string; go: Sub }[]) : []),
    { label: 'Privacy & data', go: 'privacy' },
    { label: 'Help & FAQ', go: 'help' },
  ]

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <Header title="Profile" />

      <View style={s.card}>
        <View style={s.avatar}><Text style={{ color: C.white, fontSize: 28, fontFamily: FONT.display }}>{displayName[0].toUpperCase()}</Text></View>
        <Text style={s.name}>{displayName}</Text>
        <Text style={{ color: C.muted, marginTop: 2, fontFamily: FONT.medium }}>{statusLine}</Text>
        <View style={s.statsRow}>
          <View style={s.stat}><Text style={s.statV}>{habits.length}</Text><Text style={s.statL}>Habits</Text></View>
          <View style={s.divider} />
          <View style={s.stat}><Text style={s.statV}>{totalCheckins}</Text><Text style={s.statL}>Check-ins</Text></View>
          <View style={s.divider} />
          <View style={s.stat}><Text style={s.statV}>{since ?? '—'}</Text><Text style={s.statL}>Since</Text></View>
        </View>
      </View>

      {plus ? (
        <View style={[s.plusCard, { borderColor: C.secondary }]}>
          <Text style={s.plusTitle}>⭐ Vitalis Plus</Text>
          <Text style={s.plusBody}>You’re a Plus member — unlimited habits & AI insights. Thank you!</Text>
          <Pressable onPress={() => setPlus(false)} hitSlop={6}>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 10, fontFamily: FONT.medium }}>Switch back to Free (testing)</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable style={[s.plusCard, { borderColor: C.secondary }]} onPress={openPaywall}
          accessibilityRole="button" accessibilityLabel="Upgrade to Vitalis Plus">
          <Text style={s.plusTitle}>⭐ Upgrade to Vitalis Plus</Text>
          <Text style={s.plusBody}>Unlimited habits, unlimited AI insights, advanced trends & more.</Text>
          <Text style={{ color: C.primary, fontSize: 14, fontFamily: FONT.bold, marginTop: 10 }}>See what’s included →</Text>
        </Pressable>
      )}

      <Text style={s.section}>Appearance</Text>
      <Pressable style={[s.menu, s.menuRow]} onPress={toggleDark}>
        <Text style={{ color: C.ink, fontSize: 15, fontFamily: FONT.medium }}>🌙  Dark mode</Text>
        <Toggle on={dark} onPress={toggleDark} />
      </Pressable>

      <Text style={s.section}>Account</Text>
      <View style={s.menu}>
        {menu.map((m) => (
          <Pressable key={m.label} style={s.menuRow} onPress={() => setSub(m.go)}>
            <Text style={{ color: C.ink, fontSize: 15, fontFamily: FONT.medium }}>{m.label}</Text>
            <Text style={{ color: C.muted }}>›</Text>
          </Pressable>
        ))}
        {user && (
          <Pressable style={s.menuRow} onPress={signOut}>
            <Text style={{ color: C.error, fontSize: 15, fontFamily: FONT.semibold }}>Sign out</Text>
            <Text style={{ color: C.muted }}>›</Text>
          </Pressable>
        )}
      </View>
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 10, fontFamily: FONT.medium }}>
        {configured ? 'Your habits sync securely to your account.' : 'Add Supabase keys to .env to enable accounts and secure cloud sync.'}
      </Text>
    </ScrollView>
  )
}

const CLIMATES = ['Tropical', 'Hot & dry', 'Temperate', 'Cold']

function EditProfile({ onBack }: { onBack: () => void }) {
  const C = useColors()
  const s = makeStyles(C)
  const profileName = useStore((st) => st.profileName)
  const setProfileName = useStore((st) => st.setProfileName)
  const location = useStore((st) => st.location)
  const setLocation = useStore((st) => st.setLocation)
  const climate = useStore((st) => st.climate)
  const setClimate = useStore((st) => st.setClimate)
  const [name, setName] = useState(profileName)
  const [loc, setLoc] = useState(location)
  const [clim, setClim] = useState(climate)
  const save = () => { setProfileName(name.trim()); setLocation(loc.trim()); setClimate(clim); onBack() }
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
      <SubHeader title="Edit Profile" onBack={onBack} />
      <View style={s.card2}>
        <Field label="Display name" value={name} onChangeText={setName} placeholder="Your name" />
        <Field label="Location (city / region)" value={loc} onChangeText={setLoc} placeholder="e.g. Lusaka" />
        <Text style={s.label}>Climate</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CLIMATES.map((c) => (
            <Pressable key={c} onPress={() => setClim(clim === c ? '' : c)}
              accessibilityRole="button" accessibilityLabel={c} accessibilityState={{ selected: clim === c }}
              style={[s.climateChip, clim === c ? { backgroundColor: C.primary, borderColor: C.primary } : { borderColor: C.muted + '33' }]}>
              <Text style={{ fontSize: 13, fontFamily: FONT.bold, color: clim === c ? C.white : C.muted }}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 10, fontFamily: FONT.medium }}>
          Your climate helps the AI coach tailor tips (hydration, sun timing, warmth) to where you live.
        </Text>
        <View style={{ height: 18 }} />
        <PrimaryButton label="Save" onPress={save} />
      </View>
    </ScrollView>
  )
}

function HealthScreen({ onBack }: { onBack: () => void }) {
  const C = useColors()
  const s = makeStyles(C)
  const health = useStore((st) => st.health)
  const setHealth = useStore((st) => st.setHealth)
  const [f, setF] = useState(health)
  const upd = (k: keyof typeof f) => (t: string) => setF((p) => ({ ...p, [k]: t }))
  const save = () => { setHealth(f); onBack() }
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
      <SubHeader title="Health Profile" onBack={onBack} />
      <View style={s.card2}>
        <Field label="Age" value={f.age} onChangeText={upd('age')} keyboardType="numeric" placeholder="e.g. 25" />
        <Field label="Weight (kg)" value={f.weightKg} onChangeText={upd('weightKg')} keyboardType="numeric" placeholder="e.g. 70" />
        <Field label="Height (cm)" value={f.heightCm} onChangeText={upd('heightCm')} keyboardType="numeric" placeholder="e.g. 170" />
        <Field label="Sleep goal (hrs)" value={f.sleepGoal} onChangeText={upd('sleepGoal')} keyboardType="numeric" placeholder="8" />
        <Field label="Water goal (glasses)" value={f.waterGoal} onChangeText={upd('waterGoal')} keyboardType="numeric" placeholder="8" />
        <Field label="Health notes / conditions" value={f.conditions} onChangeText={upd('conditions')} placeholder="Optional" />
        <View style={{ height: 18 }} />
        <PrimaryButton label="Save" onPress={save} />
      </View>
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 12, fontFamily: FONT.medium }}>
        ⚠️  For general wellness only — not medical advice. Stored privately on your account.
      </Text>
    </ScrollView>
  )
}

function PrivacyScreen({ onBack, onClear, onSeed, onDeleteAccount, hasAccount, configured }:
  { onBack: () => void; onClear: () => void; onSeed: () => void; onDeleteAccount: () => Promise<{ error?: string }>; hasAccount: boolean; configured: boolean }) {
  const C = useColors()
  const s = makeStyles(C)
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState(false)
  const [seeded, setSeeded] = useState(false)
  const [delConfirm, setDelConfirm] = useState(false)
  const [delBusy, setDelBusy] = useState(false)
  const [delErr, setDelErr] = useState('')
  const handle = () => {
    if (!confirm) { setConfirm(true); return }
    onClear(); setConfirm(false); setDone(true)
  }
  const seed = () => { onSeed(); setSeeded(true) }
  const del = async () => {
    if (!delConfirm) { setDelConfirm(true); return }
    setDelBusy(true); setDelErr('')
    const res = await onDeleteAccount()
    setDelBusy(false)
    if (res.error) { setDelErr(res.error); setDelConfirm(false) }
    // On success the session clears and the app returns to the sign-in screen.
  }
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
      <SubHeader title="Privacy & Data" onBack={onBack} />
      <View style={s.card2}>
        <Text style={{ color: C.ink, fontSize: 14, lineHeight: 21, fontFamily: FONT.medium }}>
          🔒  Your data is private. {configured
            ? 'Habits are protected by row-level security — only you can read or change them.'
            : 'Running in demo mode; data stays on this device.'}
        </Text>
      </View>

      <Text style={s.section}>Export</Text>
      <PrimaryButton label="Export my data (JSON)" onPress={() => exportData()} variant="ghost" />
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 10, fontFamily: FONT.medium }}>
        Save or share a full copy of your habits, check-ins, goals, and profile as a JSON file.
      </Text>

      <Text style={s.section}>Sample data</Text>
      {seeded
        ? <Text style={{ color: C.success, fontFamily: FONT.semibold, fontSize: 14 }}>✓ Sample habits added.</Text>
        : <PrimaryButton label="Load sample habits" onPress={seed} variant="ghost" />}
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 10, fontFamily: FONT.medium }}>
        Adds a few example habits with history so you can explore the app. Won't duplicate ones you already have.
      </Text>

      <Text style={s.section}>Danger zone</Text>
      {done
        ? <Text style={{ color: C.success, fontFamily: FONT.semibold, fontSize: 14 }}>✓ All habit data deleted.</Text>
        : <PrimaryButton label={confirm ? 'Tap again to permanently delete' : 'Delete all habit data'} onPress={handle} variant="danger" />}
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 12, fontFamily: FONT.medium }}>
        This clears your habits and check-ins everywhere, but keeps your account.
      </Text>

      {hasAccount && (
        <>
          <View style={{ height: 20 }} />
          {delBusy
            ? <ActivityIndicator color={C.error} />
            : <PrimaryButton label={delConfirm ? 'Tap again to permanently delete account' : 'Delete my account'} onPress={del} variant="danger" />}
          {delErr ? <Text style={{ color: C.error, fontFamily: FONT.medium, fontSize: 13, marginTop: 10 }}>{delErr}</Text> : null}
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 12, fontFamily: FONT.medium }}>
            Permanently deletes your account and all associated data (habits, profile, insights). This cannot be undone.
            You can also request deletion at siddiqui21shifa@gmail.com.
          </Text>
        </>
      )}
    </ScrollView>
  )
}

function ChangePassword({ onBack }: { onBack: () => void }) {
  const C = useColors()
  const s = makeStyles(C)
  const { updatePassword } = useAuth()
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const save = async () => {
    setErr(''); setMsg('')
    if (pw.length < 6) return setErr('Password must be at least 6 characters.')
    setBusy(true); const res = await updatePassword(pw); setBusy(false)
    if (res.error) return setErr(res.error)
    setPw(''); setMsg('Password updated.')
  }
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
      <SubHeader title="Change Password" onBack={onBack} />
      <View style={s.card2}>
        <Field label="New password" value={pw} onChangeText={setPw} placeholder="••••••••" secureTextEntry autoCapitalize="none" />
        {err ? <Text style={{ color: C.error, fontFamily: FONT.medium, fontSize: 13, marginTop: 10 }}>{err}</Text> : null}
        {msg ? <Text style={{ color: C.success, fontFamily: FONT.semibold, fontSize: 13, marginTop: 10 }}>{msg}</Text> : null}
        <View style={{ height: 16 }} />
        {busy ? <ActivityIndicator color={C.primary} /> : <PrimaryButton label="Update password" onPress={save} />}
      </View>
    </ScrollView>
  )
}

function ChangeEmail({ onBack }: { onBack: () => void }) {
  const C = useColors()
  const s = makeStyles(C)
  const { updateEmail, user } = useAuth()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const save = async () => {
    setErr(''); setMsg('')
    if (!email.trim().includes('@')) return setErr('Enter a valid email.')
    setBusy(true); const res = await updateEmail(email.trim()); setBusy(false)
    if (res.error) return setErr(res.error)
    setMsg('Confirmation sent. Check your new inbox to finish the change.')
  }
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
      <SubHeader title="Change Email" onBack={onBack} />
      <View style={s.card2}>
        <Text style={{ color: C.muted, fontSize: 13, marginBottom: 8, fontFamily: FONT.medium }}>Current: {user?.email ?? '—'}</Text>
        <Field label="New email" value={email} onChangeText={setEmail} placeholder="you@email.com" keyboardType="email-address" autoCapitalize="none" />
        {err ? <Text style={{ color: C.error, fontFamily: FONT.medium, fontSize: 13, marginTop: 10 }}>{err}</Text> : null}
        {msg ? <Text style={{ color: C.success, fontFamily: FONT.semibold, fontSize: 13, marginTop: 10 }}>{msg}</Text> : null}
        <View style={{ height: 16 }} />
        {busy ? <ActivityIndicator color={C.primary} /> : <PrimaryButton label="Update email" onPress={save} />}
      </View>
    </ScrollView>
  )
}

const FAQ: { q: string; a: string }[] = [
  { q: 'How do streaks work?', a: 'Check in each day a habit is due. Your streak is the run of consecutive on-time check-ins; miss a day and it resets.' },
  { q: 'Is my data private?', a: 'Yes. Your habits are protected by row-level security — only your account can read them. We never sell data or show ads.' },
  { q: 'What does the AI coach see?', a: 'Only a summary of your habits and goals — never your name, email, or health notes. It generates general wellness encouragement, not medical advice.' },
  { q: 'How do I export or delete my data?', a: 'Profile → Privacy & data. You can export everything as JSON or delete all habit data at any time.' },
  { q: 'Why didn’t my reminder fire?', a: 'Set a reminder time when adding/editing a habit, keep reminders enabled in Notifications, and allow notifications in your phone settings.' },
]

function HelpScreen({ onBack }: { onBack: () => void }) {
  const C = useColors()
  const s = makeStyles(C)
  const [open, setOpen] = useState<number | null>(null)

  const mail = (subject: string) => {
    const body = `\n\n---\nApp: Vitalis v${APP_VERSION}\nPlatform: ${Platform.OS} ${Platform.Version}`
    const url = `mailto:siddiqui21shifa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    Linking.openURL(url).catch(() => {})
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <SubHeader title="Help & FAQ" onBack={onBack} />

      <View style={s.menu}>
        {FAQ.map((item, i) => (
          <Pressable key={item.q} style={s.menuRow} onPress={() => setOpen(open === i ? null : i)}
            accessibilityRole="button" accessibilityLabel={item.q}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ color: C.ink, fontSize: 15, fontFamily: FONT.semibold }}>{item.q}</Text>
              {open === i ? <Text style={{ color: C.muted, fontSize: 13, marginTop: 8, lineHeight: 19 }}>{item.a}</Text> : null}
            </View>
            <Text style={{ color: C.muted }}>{open === i ? '▲' : '▼'}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.section}>Still need help?</Text>
      <PrimaryButton label="Contact support" onPress={() => mail('Vitalis — Support request')} variant="ghost" />
      <View style={{ height: 10 }} />
      <PrimaryButton label="Report a bug" onPress={() => mail('Vitalis — Bug report')} variant="ghost" />
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 12, fontFamily: FONT.medium, textAlign: 'center' }}>
        Vitalis v{APP_VERSION} · siddiqui21shifa@gmail.com
      </Text>
    </ScrollView>
  )
}

const makeStyles = (C: Palette) => StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 24, padding: 24, alignItems: 'center', ...cardShadow },
  card2: { backgroundColor: C.card, borderRadius: 20, padding: 18, ...cardShadow },
  plusCard: { backgroundColor: C.lightmint, borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 20 },
  plusTitle: { fontFamily: FONT.display, fontSize: 19, color: C.forest },
  plusBody: { color: C.mid, fontSize: 13.5, fontFamily: FONT.medium, marginTop: 6, lineHeight: 19 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: FONT.display, fontSize: 23, color: C.forest, marginTop: 12, textTransform: 'capitalize' },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18 },
  stat: { alignItems: 'center', paddingHorizontal: 18 },
  statV: { fontFamily: FONT.mono, fontSize: 18, color: C.primary },
  statL: { fontSize: 12, fontFamily: FONT.medium, color: C.muted, marginTop: 2 },
  divider: { width: 1, height: 36, backgroundColor: C.muted + '33' },
  section: { fontFamily: FONT.display, fontSize: 19, color: C.forest, marginTop: 24, marginBottom: 12 },
  menu: { backgroundColor: C.card, borderRadius: 18, overflow: 'hidden', ...cardShadow },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: C.muted + '22' },
  label: { fontSize: 13, fontFamily: FONT.bold, color: C.muted, marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: C.canvas, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontFamily: FONT.sans, color: C.ink, borderWidth: 1, borderColor: C.muted + '33' },
  climateChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
})
