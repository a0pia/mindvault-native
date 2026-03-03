import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { useStudyStats } from '../../src/hooks/useStudyStats';
import { localDb } from '../../src/services/localDb';
import { Brain, PlusCircle, ChevronRight, Clock, Target } from 'lucide-react-native';

export default function AnalyticsScreen() {
    const { stats, isLoading, refetch } = useStudyStats();
    const [isModalVisible, setModalVisible] = useState(false);
    const [subject, setSubject] = useState('');
    const [duration, setDuration] = useState('30');
    const [qCount, setQCount] = useState('0');

    const COLORS = ['#3b82f6', '#818cf8', '#2dd4bf', '#f59e0b', '#ec4899'];

    const saveLog = async () => {
        if (!subject.trim()) return;
        await localDb.addStudySession({
            subject: subject.trim(),
            duration: parseInt(duration) || 0,
            totalQuestions: parseInt(qCount) || 0,
            correctCount: 0,
            wrongCount: 0,
            timestamp: Date.now(),
            type: 'manual'
        });
        refetch();
        setModalVisible(false);
        setSubject('');
        setDuration('30');
        setQCount('0');
    };

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={styles.loadingText}>Yükleniyor...</Text>
            </View>
        );
    }

    // Calculate highest minute value for simple bar chart scaling
    const maxMins = Math.max(...(stats.chartData.map((d: any) => d.minutes)), 1);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Haftalık Analiz</Text>
            </View>

            <ScrollView style={styles.flex1} contentContainerStyle={styles.scrollContent}>

                {/* Manual Enter Box */}
                <TouchableOpacity style={styles.addLogBox} onPress={() => setModalVisible(true)}>
                    <View style={{ position: 'absolute', top: -10, right: -10, opacity: 0.1, transform: [{ rotate: '12deg' }] }}>
                        <Brain size={80} color="#3b82f6" />
                    </View>
                    <View style={styles.rowBetween}>
                        <View style={styles.row}>
                            <View style={styles.iconBadge}><PlusCircle size={24} color="#fff" /></View>
                            <View style={{ marginLeft: 16 }}>
                                <Text style={styles.addLogTitle}>MANUEL EKRAN</Text>
                                <Text style={styles.addLogSub}>Manuel soru ve süre gir</Text>
                            </View>
                        </View>
                        <ChevronRight size={24} color="rgba(59, 130, 246, 0.5)" />
                    </View>
                </TouchableOpacity>

                {/* Quick Stats Grid */}
                <View style={styles.grid}>
                    <View style={styles.card}>
                        <View style={{ position: 'absolute', top: 10, right: 10, opacity: 0.05 }}><Target size={40} color="#6366f1" /></View>
                        <Text style={[styles.cardTitle, { color: '#818cf8' }]}>TOPLAM SORU</Text>
                        <Text style={styles.cardVal}>{stats?.questionStats?.total || 0}</Text>
                        <View style={styles.successBadge}>
                            <Text style={styles.successText}>%{stats?.questionStats?.accuracy || 0} Başarı</Text>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <View style={{ position: 'absolute', top: 10, right: 10, opacity: 0.05 }}><Clock size={40} color="#3b82f6" /></View>
                        <Text style={[styles.cardTitle, { color: '#60a5fa' }]}>HAFTALIK ODAK</Text>
                        <Text style={styles.cardVal}>{stats?.weeklyMinutes || 0}</Text>
                        <Text style={styles.cardUnit}>DAKİKA</Text>
                    </View>
                </View>

                {/* Weekly Trend Bar Chart (Native UI Mock) */}
                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>TREND</Text>
                    <View style={styles.chartArea}>
                        {stats.chartData.map((day: any, i: number) => {
                            const heightPct = (day.minutes / maxMins) * 100;
                            const isLast = i === stats.chartData.length - 1;
                            return (
                                <View key={i} style={styles.barCol}>
                                    <View style={styles.barWrap}>
                                        <View style={[styles.barFill, { height: `${heightPct}%`, backgroundColor: isLast ? '#3b82f6' : 'rgba(59, 130, 246, 0.2)' }]} />
                                    </View>
                                    <Text style={styles.barLabel}>{day.name.substring(0, 3)}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Subject Distribution Mock */}
                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>DERS DAĞILIMI</Text>
                    {stats.subjectData.length > 0 ? (
                        <View style={styles.distData}>
                            {stats.subjectData.slice(0, 5).map((s: any, i: number) => (
                                <View key={i} style={styles.distRow}>
                                    <View style={styles.row}>
                                        <View style={[styles.distDot, { backgroundColor: COLORS[i % COLORS.length] }]} />
                                        <Text style={styles.distName}>{s.name}</Text>
                                    </View>
                                    <Text style={styles.distVal}>{s.minutes} dk</Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.noData}>Yeterli veri bulunmuyor.</Text>
                    )}
                </View>

                {/* Yesterday Stats */}
                <View style={[styles.panel, { backgroundColor: 'rgba(255,255,255,0.03)' }]}>
                    <Text style={styles.panelTitle}>DÜNÜN ÖZETİ</Text>
                    <View style={styles.rowBetween}>
                        <View style={styles.centerCol}>
                            <Text style={styles.yestVal}>{stats?.yesterdayStats?.minutes || 0}</Text>
                            <Text style={[styles.yestLabel, { color: '#3b82f6' }]}>DAKİKA ÇALIŞMA</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.centerCol}>
                            <Text style={styles.yestVal}>{stats?.yesterdayStats?.totalQuestions || 0}</Text>
                            <Text style={[styles.yestLabel, { color: '#10b981' }]}>SORU ÇÖZÜLDÜ</Text>
                        </View>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Manual Logger Modal */}
            <Modal visible={isModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalHeading}>Eksik Kayıt Ekle</Text>
                        <Text style={styles.modalDesc}>Pomodoro kullanmadığın çalışmaları manuel gir</Text>

                        <TextInput style={styles.input} value={subject} onChangeText={setSubject} placeholder="Ders/Konu Adı..." placeholderTextColor="#475569" />

                        <View style={styles.rowBetween}>
                            <View style={{ flex: 1, marginRight: 8 }}>
                                <Text style={styles.inputLabel}>Süre (dk)</Text>
                                <TextInput style={styles.input} keyboardType="numeric" value={duration} onChangeText={setDuration} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 8 }}>
                                <Text style={styles.inputLabel}>Soru Sayısı</Text>
                                <TextInput style={styles.input} keyboardType="numeric" value={qCount} onChangeText={setQCount} />
                            </View>
                        </View>

                        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}><Text style={styles.cancelBtnText}>İPTAL</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={saveLog}><Text style={styles.saveBtnText}>KAYDET</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#020617', paddingTop: 60 },
    flex1: { flex: 1 },
    header: { paddingHorizontal: 24, marginBottom: 24 },
    headerTitle: { color: '#f8fafc', fontSize: 24, fontWeight: '900' },
    loadingText: { color: '#94a3b8', fontSize: 14, fontWeight: 'bold' },
    scrollContent: { paddingHorizontal: 24 },
    row: { flexDirection: 'row', alignItems: 'center' },
    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

    addLogBox: {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.3)',
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        overflow: 'hidden',
    },
    iconBadge: {
        width: 48,
        height: 48,
        backgroundColor: '#3b82f6',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#3b82f6', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }
    },
    addLogTitle: { color: '#3b82f6', fontSize: 10, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
    addLogSub: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold', marginTop: 2 },

    grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    card: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 20, marginHorizontal: 4, minHeight: 120, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
    cardTitle: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
    cardVal: { color: '#f8fafc', fontSize: 28, fontWeight: '900' },
    cardUnit: { color: '#94a3b8', fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 4 },
    successBadge: { backgroundColor: 'rgba(16, 185, 129, 0.1)', alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8, marginTop: 4 },
    successText: { color: '#34d399', fontSize: 9, fontWeight: 'bold' },

    panel: { backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
    panelTitle: { color: '#94a3b8', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 16 },

    chartArea: { height: 120, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
    barCol: { alignItems: 'center', flex: 1 },
    barWrap: { height: 100, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
    barFill: { width: '50%', borderRadius: 8, minHeight: 4 },
    barLabel: { color: '#94a3b8', fontSize: 9, fontWeight: 'bold', marginTop: 8 },

    distData: { width: '100%' },
    distRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    distDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    distName: { color: '#cbd5e1', fontSize: 12, fontWeight: 'bold' },
    distVal: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold' },
    noData: { color: '#64748b', fontStyle: 'italic', fontSize: 12, textAlign: 'center', paddingVertical: 20 },

    centerCol: { alignItems: 'center', flex: 1 },
    yestVal: { color: '#f8fafc', fontSize: 32, fontWeight: '900', tabularNums: true },
    yestLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 4 },
    divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.1)' },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 24 },
    modalContent: { backgroundColor: '#0f172a', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    modalHeading: { color: '#f8fafc', fontSize: 18, fontWeight: '900' },
    modalDesc: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold', marginBottom: 20, marginTop: 4 },
    input: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#f8fafc', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, marginBottom: 16, fontSize: 14, fontWeight: 'bold' },
    inputLabel: { color: '#94a3b8', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', marginBottom: 6 },
    cancelBtn: { flex: 1, paddingVertical: 14, alignItems: 'center' },
    cancelBtnText: { color: '#94a3b8', fontSize: 12, fontWeight: '900' },
    saveBtn: { flex: 2, backgroundColor: '#3b82f6', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
    saveBtnText: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 1 }
});
