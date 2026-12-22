import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { colors, styles } from './ui';

const STEPS = [
  {
    title: 'Plug in the cable',
    text: 'Connect the phone to the PC with a USB cable that carries data. Some cheap cables only charge.',
  },
  {
    title: 'Turn on File transfer',
    text: 'Unlock the phone, swipe down from the top, tap the USB notification and pick File transfer. PC-Share then says Ready.',
  },
  {
    title: 'Open the folder on the PC',
    text: 'Windows: File Explorer › This PC › your phone › Internal storage › Download › PC-Share.',
  },
  {
    title: 'Don’t see a new file?',
    text: 'Press F5 in File Explorer to refresh. No need to unplug the cable.',
  },
];

const TIPS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'terminal',
    title: 'Commands',
    text: 'Save as .txt to copy it on the PC, as .bat to run it on Windows, or as .sh on Mac and Linux.',
  },
  {
    icon: 'send',
    title: 'From any app',
    text: 'Tap Share › PC-Share to send text, links, photos or files straight to the folder.',
  },
  {
    icon: 'computer',
    title: 'Mac',
    text: 'macOS can’t open Android phones over USB by itself. Use an Android file transfer (MTP) app.',
  },
];

/** "How to connect": four steps on a timeline, then a few tips. */
export default function HelpScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {STEPS.map((step, i) => {
            const last = i === STEPS.length - 1;
            return (
              <View
                key={step.title}
                style={styles.step}
                accessible
                accessibilityLabel={`Step ${i + 1}. ${step.title}. ${step.text}`}
              >
                <View style={styles.stepRail}>
                  <View style={styles.stepDot}>
                    <Text style={styles.stepDotText}>{i + 1}</Text>
                  </View>
                  {!last && <View style={styles.stepLine} />}
                </View>
                <View style={[styles.stepBody, last && { paddingBottom: 0 }]}>
                  <Text style={styles.title}>{step.title}</Text>
                  <Text style={styles.sub}>{step.text}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={[styles.label, { marginTop: 8, marginBottom: 0 }]} accessibilityRole="header">
          Good to know
        </Text>
        <View style={[styles.card, { paddingVertical: 6 }]}>
          {TIPS.map((tip, i) => (
            <View key={tip.title}>
              {i > 0 && <View style={styles.hairline} />}
              <View style={styles.tipRow} accessible accessibilityLabel={`${tip.title}. ${tip.text}`}>
                <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
                  <Icon name={tip.icon} size={22} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.title}>{tip.title}</Text>
                  <Text style={styles.sub}>{tip.text}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
