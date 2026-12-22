import { Platform, StyleSheet } from 'react-native';

export const colors = {
  bg: '#F6F7F9',
  card: '#FFFFFF',
  text: '#1B1F24',
  muted: '#6B7280',
  primary: '#3F3FBF', // same purple as the app icon; white text on it is 7.9:1
  primaryText: '#FFFFFF',
  primarySoft: '#ECECFA', // secondary buttons; primary text on it is 6.7:1
  border: '#D9DEE5',
  ok: '#1E7F4F',
  okSoft: '#E3F4EA', // background of the USB "Active" badge
  okStrong: '#166A42', // badge text on okSoft (5.8:1)
  error: '#B3261E', // white on it 6.5:1
  errorSoft: '#FCEEEE', // "Delete all…" button; error text on it 5.8:1
};

/** Android touch feedback for Pressable (pass as android_ripple). */
export const ripple = {
  onPrimary: { color: 'rgba(255,255,255,0.28)' },
  onSoft: { color: 'rgba(63,63,191,0.16)' },
  onDanger: { color: 'rgba(179,38,30,0.16)' },
};

export const styles = StyleSheet.create({
  // Root of the app: the status bar / gesture bar areas show this colour, content stays inside.
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  hint: {
    fontSize: 14,
    color: colors.muted,
  },
  label: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 8,
  },
  textArea: {
    minHeight: 180,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Menlo',
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  input: {
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    overflow: 'hidden',
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondary: {
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    overflow: 'hidden',
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonSecondaryText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonGhost: {
    borderRadius: 10,
    overflow: 'hidden',
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonGhostText: {
    color: colors.muted,
    fontSize: 15,
  },
  status: {
    fontSize: 14,
    color: colors.ok,
  },
  statusError: {
    fontSize: 14,
    color: colors.error,
  },
  footnote: {
    marginTop: 20,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.okSoft,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.ok,
  },
  badgeText: {
    color: colors.okStrong,
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
  },
  hidden: {
    display: 'none',
  },

  // ---- Saved files screen ----
  filesHeader: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
    marginLeft: -10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  filesList: {
    padding: 20,
    paddingBottom: 56,
  },
  listGap: {
    height: 8,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    overflow: 'hidden',
  },
  fileTag: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  fileMeta: {
    marginTop: 2,
    fontSize: 13,
    color: colors.muted,
  },
  emptyBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  buttonDangerSoft: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.errorSoft,
    borderRadius: 10,
    overflow: 'hidden',
  },
  buttonDangerSoftText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.error,
  },
  buttonDanger: {
    backgroundColor: colors.error,
    borderRadius: 10,
    overflow: 'hidden',
    paddingVertical: 14,
    alignItems: 'center',
  },

  // ---- confirm dialog ----
  scrim: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  dialog: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  dialogTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.text,
  },
  dialogBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
});
