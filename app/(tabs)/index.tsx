import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useUser } from '../../src/context/UserContext';
import { useStudyStats } from '../../src/hooks/useStudyStats';
import { usePomodoro } from '../../src/context/PomodoroContext';
import { useRouter } from 'expo-router';
import ModernLogo from '../../src/components/ModernLogo';
import { Target, Flame, Brain, GraduationCap, BarChart2, BookOpen, Calendar, Timer, ChevronRight } from 'lucide-react-native';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale/tr';

export default function DashboardScreen() {
  const { user, loading: userLoading } = useUser();
  const { stats, isLoading: statsLoading } = useStudyStats();
  const { isActive, mode, timeLeft, loading: pomoLoading } = usePomodoro();
  const router = useRouter();

  if (userLoading || statsLoading || pomoLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </View>
    );
  }

  const dateStr = format(new Date(), 'd MMMM yyyy', { locale: tr });
  const timeStr = format(new Date(), 'HH:mm'); // Static for now to save renders

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <ModernLogo size={48} />
        <Text style={styles.greeting}>MindVault Mobile</Text>
        <View style={styles.dateBadge}>
          <Text style={styles.dateText}>{dateStr} • <Text style={{ color: '#3b82f6' }}>{timeStr}</Text></Text>
        </View>
      </View>

      {/* Top Stats Grid */}
      <View style={styles.grid}>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/focus')}>
          <Target size={20} color="#3b82f6" style={styles.cardIcon} />
          <View>
            <Text style={styles.cardValue}>
              {stats?.todayMinutes || 0}
              <Text style={styles.cardSubValue}> / {(user?.dailyGoalHours || 4) * 60} dk</Text>
            </Text>
            <Text style={[styles.cardLabel, { color: '#3b82f6' }]}>BUGÜNKÜ ODAK</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.card}>
          <Flame size={20} color="#f97316" style={styles.cardIcon} />
          <View>
            <Text style={styles.cardValue}>
              {user?.currentStreak || 0}
              <Text style={styles.cardSubValue}> Gün</Text>
            </Text>
            <Text style={[styles.cardLabel, { color: '#f97316' }]}>AKTİF SERİ</Text>
          </View>
        </View>
      </View>

      {/* Today's Questions Widget */}
      <TouchableOpacity style={[styles.fullCard, { borderColor: 'rgba(16, 185, 129, 0.3)', backgroundColor: 'rgba(16, 185, 129, 0.05)' }]} onPress={() => router.push('/subjects')}>
        <View style={styles.rowBetween}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
              <Brain size={24} color="#10b981" />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.cardLabel, { color: '#10b981' }]}>BUGÜN ÇÖZÜLEN</Text>
              <Text style={styles.cardValue}>{stats?.todayQuestions?.total || 0}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCol}>
              <Text style={[styles.cardLabel, { color: '#10b981', fontSize: 9 }]}>DOĞRU</Text>
              <Text style={styles.smCardValue}>{stats?.todayQuestions?.correct || 0}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={[styles.cardLabel, { color: '#f43f5e', fontSize: 9 }]}>YANLIŞ</Text>
              <Text style={styles.smCardValue}>{stats?.todayQuestions?.wrong || 0}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={[styles.cardLabel, { color: '#3b82f6', fontSize: 9 }]}>NET</Text>
              <Text style={styles.smCardValue}>
                {((stats?.todayQuestions?.correct || 0) - ((stats?.todayQuestions?.wrong || 0) * 0.25)).toFixed(2).replace('.00', '')}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {/* Next Exam Widget */}
      {stats?.nextExam && (
        <TouchableOpacity style={[styles.fullCard, { borderColor: 'rgba(244, 63, 94, 0.3)', backgroundColor: 'rgba(244, 63, 94, 0.05)' }]} onPress={() => router.push('/subjects')}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.cardLabel, { color: '#f43f5e' }]}>SIRADAKİ SINAV</Text>
              <Text style={styles.cardTitle}>{stats.nextExam.title}</Text>
              <Text style={styles.cardSubTitle}>{format(stats.nextExam.date, 'd MMMM', { locale: tr })}</Text>
            </View>
            <View style={styles.examBadge}>
              <Text style={styles.examDays}>{stats.nextExam.daysLeft === 0 ? 'Bugün' : stats.nextExam.daysLeft}</Text>
              <Text style={styles.examLabel}>{stats.nextExam.daysLeft === 0 ? '---' : 'GÜN KALDI'}</Text>
            </View>
          </View>
          <View style={{ position: 'absolute', right: -20, top: -20, opacity: 0.05, transform: [{ rotate: '12deg' }] }}>
            <GraduationCap size={120} color="#f43f5e" />
          </View>
        </TouchableOpacity>
      )}

      {/* Fast Pomodoro Launch */}
      <View style={[styles.fullCard, { borderColor: 'rgba(59, 130, 246, 0.2)', backgroundColor: 'rgba(59, 130, 246, 0.05)' }]}>
        {isActive ? (
          <View style={{ alignItems: 'center' }}>
            <Text style={[styles.cardLabel, { color: '#f8fafc', marginBottom: 8 }]}>{mode === 'focus' ? 'ODAĞIN DEVAM EDİYOR' : 'MOLAN DEVAM EDİYOR'}</Text>
            <Text style={styles.timerText}>
              {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
            </Text>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push('/focus')}>
              <Text style={styles.secondaryButtonText}>ODAK GÖRÜNÜMÜ</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={styles.cardTitle}>Yeni Oturum</Text>
            <Text style={[styles.cardSubTitle, { marginBottom: 16 }]}>Pomodoro sayacı ile hemen başla.</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/focus')}>
              <Text style={styles.primaryButtonText}>HIZLI BAŞLAT</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // Extremely dark slate for premium OLED feel
  },
  content: {
    padding: 24,
    paddingTop: 60, // Account for notch
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  greeting: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 16,
    marginBottom: 12,
  },
  dateBadge: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  dateText: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 24,
    padding: 20,
    width: '48%',
    minHeight: 120,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  fullCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  cardIcon: {
    marginBottom: 16,
  },
  cardValue: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '900',
  },
  cardSubValue: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '900',
    marginTop: 2,
    letterSpacing: 1,
  },
  smCardValue: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '900',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCol: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  cardTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  cardSubTitle: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  examBadge: {
    backgroundColor: '#f43f5e',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  examDays: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  examLabel: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  timerText: {
    color: '#3b82f6',
    fontSize: 48,
    fontWeight: '900',
    marginBottom: 16,
    fontVariant: ['tabular-nums'],
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  secondaryButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  }
});
