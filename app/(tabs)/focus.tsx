import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { usePomodoro } from '../../src/context/PomodoroContext';
import { localDb } from '../../src/services/localDb';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps, withTiming, Easing } from 'react-native-reanimated';
import { Settings2, Play, Square, RotateCcw } from 'lucide-react-native';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const CIRCLE_LENGTH = 282.7; // 2 * PI * r (r = 45)

export default function FocusScreen() {
    const { timeLeft, isActive, toggleTimer, resetTimer, mode, setMode, getTotalTimeForMode, selectedSubject, setSelectedSubject, loading } = usePomodoro();
    const [subjects, setSubjects] = useState<any[]>([]);

    useEffect(() => {
        const fetchSubs = async () => {
            const subs = await localDb.getSubjects();
            setSubjects(subs);
        };
        fetchSubs();
    }, []);

    const animatedProps = useAnimatedProps(() => {
        const totalTime = getTotalTimeForMode();
        const progress = totalTime > 0 ? (1 - timeLeft / totalTime) : 0;
        return {
            strokeDashoffset: withTiming(CIRCLE_LENGTH * progress, { duration: 1000, easing: Easing.linear }),
        };
    });

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={styles.loadingText}>Yükleniyor...</Text>
            </View>
        );
    }

    const getModeColor = () => {
        if (mode === 'focus') return '#3b82f6';
        if (mode === 'shortBreak') return '#10b981';
        return '#6366f1';
    };

    const getModeLabel = () => {
        if (mode === 'focus') return 'ODAK';
        if (mode === 'shortBreak') return 'KISA MOLA';
        return 'UZUN MOLA';
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Odak</Text>
                <TouchableOpacity style={styles.iconButton}>
                    <Settings2 size={24} color="#94a3b8" />
                </TouchableOpacity>
            </View>

            <View style={styles.modeTabs}>
                <TouchableOpacity style={[styles.tab, mode === 'focus' && { backgroundColor: '#3b82f6' }]} onPress={() => setMode('focus')}>
                    <Text style={[styles.tabText, mode === 'focus' && styles.tabTextActive]}>Odak</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, mode === 'shortBreak' && { backgroundColor: '#10b981' }]} onPress={() => setMode('shortBreak')}>
                    <Text style={[styles.tabText, mode === 'shortBreak' && styles.tabTextActive]}>Kısa Mola</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, mode === 'longBreak' && { backgroundColor: '#6366f1' }]} onPress={() => setMode('longBreak')}>
                    <Text style={[styles.tabText, mode === 'longBreak' && styles.tabTextActive]}>Uzun Mola</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.subjectLabel}>Şu an neye odaklanıyorsun?</Text>
            <View style={styles.subjectSelector}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <TouchableOpacity style={[styles.subPill, selectedSubject === '' && styles.subPillActive]} onPress={() => setSelectedSubject('')}>
                        <Text style={[styles.subPillText, selectedSubject === '' && styles.subPillTextActive]}>Genel</Text>
                    </TouchableOpacity>
                    {subjects.map(s => (
                        <TouchableOpacity key={s.id} style={[styles.subPill, selectedSubject === s.name && styles.subPillActive]} onPress={() => setSelectedSubject(s.name)}>
                            <Text style={[styles.subPillText, selectedSubject === s.name && styles.subPillTextActive]}>{s.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <View style={styles.timerContainer}>
                <View style={styles.svgWrapper}>
                    <Svg height="100%" width="100%" viewBox="0 0 100 100" style={{ transform: [{ rotate: '-90deg' }] }}>
                        <Circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2.5" />
                        <AnimatedCircle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke={getModeColor()}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={CIRCLE_LENGTH}
                            animatedProps={animatedProps}
                        />
                    </Svg>
                </View>
                <View style={styles.timerTextContainer}>
                    <Text style={styles.timerText}>
                        {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                    </Text>
                    <View style={styles.modeBadge}>
                        <Text style={styles.modeBadgeText}>{getModeLabel()}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.controls}>
                <TouchableOpacity style={styles.controlBtn} onPress={resetTimer}>
                    <RotateCcw size={28} color="#94a3b8" />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.mainBtn, { backgroundColor: getModeColor() }]} onPress={toggleTimer}>
                    {isActive ? <Square size={32} color="#fff" fill="#fff" /> : <Play size={32} color="#fff" fill="#fff" />}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#020617',
    },
    content: {
        padding: 24,
        paddingTop: 60,
        alignItems: 'center',
    },
    loadingText: {
        color: '#94a3b8',
        fontSize: 14,
        fontWeight: 'bold',
    },
    header: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    headerTitle: {
        color: '#f8fafc',
        fontSize: 24,
        fontWeight: '900',
    },
    iconButton: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: 12,
        borderRadius: 16,
    },
    modeTabs: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: 4,
        borderRadius: 16,
        width: '100%',
        marginBottom: 24,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    tabText: {
        color: '#64748b',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    tabTextActive: {
        color: '#ffffff',
    },
    subjectLabel: {
        color: '#64748b',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
    },
    subjectSelector: {
        width: '100%',
        marginBottom: 40,
    },
    subPill: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    subPillActive: {
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
    },
    subPillText: {
        color: '#94a3b8',
        fontSize: 14,
        fontWeight: 'bold',
    },
    subPillTextActive: {
        color: '#3b82f6',
    },
    timerContainer: {
        width: 280,
        height: 280,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    svgWrapper: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    timerTextContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    timerText: {
        color: '#f8fafc',
        fontSize: 64,
        fontWeight: '900',
        fontVariant: ['tabular-nums'],
        letterSpacing: -2,
    },
    modeBadge: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        marginTop: 8,
    },
    modeBadgeText: {
        color: '#94a3b8',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 1,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    controlBtn: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 24,
    },
    mainBtn: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
});
