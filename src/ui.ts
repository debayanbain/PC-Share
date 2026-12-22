import { Platform, StyleSheet } from 'react-native';

/**
 * Design tokens. Flat look: white surfaces on a light grey background, no borders or shadows
 * except where a border carries meaning (selected option, input). Contrast checked (WCAG AA):
 * every text colour below is at least 4.5:1 on the background it is used on.
 */
export const colors = {
  bg: '#F2F2F6',
  surface: '#FFFFFF',
  track: '#E6E6EE', // segmented control track, empty states
  line: '#C9CAD6', // input outlines, decorative only
  text: '#15151C', // 16.3:1 on bg
  muted: '#5C5E6B', // 5.8:1 on bg, 6.4:1 on white
  primary: '#3F3FBF', // the app icon's purple; white on it 7.9:1
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#DCDCF6', // 5.8:1 on primary
  primarySoft: '#E8E8F8', // primary on it 6.5:1
  ok: '#1E7F4F',
  okSoft: '#E2F3E9',
  okStrong: '#166A42', // 5.7:1 on okSoft
  warn: '#8A4B00', // 6.1:1 on warnSoft
  warnSoft: '#FFF0DA',
  error: '#B3261E', // 6.5:1 on white; white on it 6.5:1
  errorSoft: '#FCECEC', // error on it 5.7:1
};

/** Android touch feedback for Pressable (pass as android_ripple). */
export const ripple = {
  onPrimary: { color: 'rgba(255,255,255,0.24)' },
  onSurface: { color: 'rgba(63,63,191,0.12)' },
  onDanger: { color: 'rgba(179,38,30,0.14)' },
};

const mono = Platform.OS === 'android' ? 'monospace' : 'Menlo';

export const styles = StyleSheet.create({
  // ---- layout ----
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40, gap: 16 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  center: { alignItems: 'center', justifyContent: 'center' },

  // ---- type ----
  h1: { fontSize: 26, fontWeight: '800', color: colors.text },
  h2: { fontSize: 20, fontWeight: '700', color: colors.text },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  sub: { fontSize: 14, lineHeight: 20, color: colors.muted },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: -6 },
  textCenter: { textAlign: 'center' },

  // ---- surfaces ----
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 20 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },

  // ---- buttons ----
  button: {
    minHeight: 56,
    borderRadius: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  buttonSmall: { minHeight: 48, borderRadius: 14, paddingHorizontal: 16 },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonTonal: { backgroundColor: colors.primarySoft },
  buttonDanger: { backgroundColor: colors.error },
  buttonDangerTonal: { backgroundColor: colors.errorSoft },
  buttonPlain: { backgroundColor: 'transparent' },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { fontSize: 16, fontWeight: '700' },

  // ---- inputs ----
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.text,
  },
  textArea: {
    minHeight: 200,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    textAlignVertical: 'top',
    fontFamily: mono,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },

  // ---- status banner ----
  banner: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 14, alignItems: 'flex-start' },
  bannerOk: { backgroundColor: colors.okSoft },
  bannerError: { backgroundColor: colors.errorSoft },
  bannerText: { flex: 1, fontSize: 14, lineHeight: 20 },

  // ---- USB "Active" pill (header) ----
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.okSoft,
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.ok },
  badgeText: { fontSize: 13, fontWeight: '700', color: colors.okStrong },

  // ---- segmented control ----
  segmented: { flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: colors.track },
  segment: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  segmentOn: { backgroundColor: colors.surface },
  segmentText: { fontSize: 15, fontWeight: '700' },

  // ---- "Save as" options ----
  options: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  optionOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optionExt: { fontFamily: mono, fontSize: 16, fontWeight: '700', color: colors.text },
  optionSub: { marginTop: 2, fontSize: 12, fontWeight: '600', color: colors.muted, textAlign: 'center' },

  // ---- home ----
  home: { padding: 20, paddingTop: 16, paddingBottom: 32, gap: 16 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  brandIcon: { width: 40, height: 40, borderRadius: 12 },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  linkText: { fontSize: 15, fontWeight: '700', color: colors.primary },
  diagram: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  device: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  wire: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 8 },
  wireSolid: { flex: 1, height: 3, borderRadius: 2 },
  wireDash: { width: 10, height: 3, borderRadius: 2 },
  cta: {
    minHeight: 72,
    borderRadius: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  ctaTitle: { fontSize: 18, fontWeight: '800', color: colors.onPrimary },
  ctaSub: { marginTop: 2, fontSize: 14, color: colors.onPrimaryMuted },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: {
    flex: 1,
    minHeight: 132,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  tileCount: { fontSize: 28, fontWeight: '800', color: colors.text },
  version: { marginTop: 8, fontSize: 13, color: colors.muted, textAlign: 'center' },

  // ---- send: pick files ----
  pickTile: {
    minHeight: 220,
    padding: 24,
    gap: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bigIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },

  // ---- saved files ----
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  list: { paddingHorizontal: 20, paddingBottom: 40, gap: 8, flexGrow: 1 },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fileName: { fontSize: 15, fontWeight: '600', color: colors.text },
  fileMeta: { marginTop: 2, fontSize: 13, color: colors.muted },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  listNote: { marginTop: 8, fontSize: 13, lineHeight: 19, color: colors.muted, textAlign: 'center' },

  // ---- dialog ----
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: colors.surface, borderRadius: 24, padding: 24, gap: 12 },

  // ---- help (timeline) ----
  step: { flexDirection: 'row', gap: 16 },
  stepRail: { alignItems: 'center', width: 32 },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotText: { fontSize: 15, fontWeight: '800', color: colors.onPrimary },
  stepLine: { flex: 1, width: 2, marginVertical: 4, backgroundColor: colors.line },
  stepBody: { flex: 1, paddingTop: 4, paddingBottom: 24, gap: 4 },
  tipRow: { flexDirection: 'row', gap: 14, paddingVertical: 14, alignItems: 'flex-start' },
  hairline: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
});
