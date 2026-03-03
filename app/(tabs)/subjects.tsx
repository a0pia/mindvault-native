import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { localDb } from '../../src/services/localDb';
import { Plus, CheckCircle2, Circle, ChevronRight, X } from 'lucide-react-native';

export default function SubjectsScreen() {
    const [subjects, setSubjects] = useState<any[]>([]);
    const [tags, setTags] = useState<any[]>([]);
    const [isModalVisible, setModalVisible] = useState(false);
    const [editingTopic, setEditingTopic] = useState<any>(null);

    // Edit fields
    const [qCount, setQCount] = useState('');
    const [tCorrect, setTCorrect] = useState('');
    const [tWrong, setTWrong] = useState('');
    const [tDuration, setTDuration] = useState('');

    // Bulk add fields
    const [isBulkAdding, setIsBulkAdding] = useState(false);
    const [bulkText, setBulkText] = useState('');
    const [selectedTag, setSelectedTag] = useState('');

    const refreshData = async () => {
        const subs = await localDb.getSubjects();
        const ts = await localDb.getSubjectTags();
        setSubjects(subs);
        setTags(ts);
    };

    useEffect(() => {
        refreshData();
    }, []);

    const handleBulkAdd = async () => {
        if (!bulkText.trim() || !selectedTag) return;
        const lines = bulkText.split('\n').map(l => l.trim()).filter(l => l !== '');
        await localDb.bulkAddSubjects(lines, selectedTag);
        refreshData();
        setBulkText('');
        setIsBulkAdding(false);
    };

    const saveTopicStats = async () => {
        if (!editingTopic) return;
        const newCount = parseInt(qCount) || 0;
        const oldCount = editingTopic.solvedQuestions || 0;
        const explicitTotal = (parseInt(tCorrect) || 0) + (parseInt(tWrong) || 0);
        const calculatedTotal = explicitTotal > 0 ? explicitTotal : newCount;
        const diff = calculatedTotal > oldCount ? calculatedTotal - oldCount : 0;

        await localDb.updateSubject(editingTopic.id, { solvedQuestions: Math.max(oldCount, calculatedTotal), hasSolved: true });

        if (calculatedTotal > 0 || parseInt(tDuration) > 0) {
            await localDb.addStudySession({
                subject: editingTopic.name,
                duration: parseInt(tDuration) || 0,
                correctCount: parseInt(tCorrect) || 0,
                wrongCount: parseInt(tWrong) || 0,
                totalQuestions: diff > 0 ? diff : calculatedTotal,
                timestamp: Date.now(),
                type: 'manual'
            });
        }

        refreshData();
        setModalVisible(false);
        setEditingTopic(null);
        setQCount('');
        setTCorrect('');
        setTWrong('');
        setTDuration('');
    };

    const toggleComplete = async (subj: any) => {
        await localDb.updateSubject(subj.id, { isCompleted: !subj.isCompleted });
        refreshData();
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Ders Planım</Text>
                <TouchableOpacity style={styles.addButton} onPress={() => setIsBulkAdding(true)}>
                    <Plus size={20} color="#fff" />
                    <Text style={styles.addButtonText}>KONU EKLE</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.flex1} contentContainerStyle={styles.scrollContent}>
                {/* Tags Row */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsScroll}>
                    {tags.map(tag => (
                        <View key={tag.id} style={styles.tagBadge}>
                            <Text style={styles.tagText}>{tag.name}</Text>
                        </View>
                    ))}
                </ScrollView>

                {isBulkAdding && (
                    <View style={styles.bulkBox}>
                        <Text style={styles.label}>Ders Kategorisi Seçin</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
                            {tags.map(t => (
                                <TouchableOpacity key={t.id} onPress={() => setSelectedTag(t.name)} style={[styles.tagSelect, selectedTag === t.name && styles.tagSelectActive]}>
                                    <Text style={[styles.tagSelectText, selectedTag === t.name && styles.tagSelectTextActive]}>{t.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TextInput
                            style={styles.textArea}
                            placeholder="Konuları alt alta yazın...\nÖrn: Sayılar\nÜslü Sayılar"
                            placeholderTextColor="#64748b"
                            multiline
                            value={bulkText}
                            onChangeText={setBulkText}
                        />
                        <View style={styles.row}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsBulkAdding(false)}>
                                <Text style={styles.cancelBtnText}>VAZGEÇ</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleBulkAdd}>
                                <Text style={styles.saveBtnText}>EKLE</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {tags.map(tag => {
                    const items = subjects.filter(s => s.category === tag.name);
                    if (items.length === 0 && !isBulkAdding) return null;
                    return (
                        <View key={tag.id} style={styles.categoryBlock}>
                            <View style={styles.categoryHeader}>
                                <Text style={styles.categoryTitle}>{tag.name}</Text>
                                <Text style={styles.categoryCount}>{items.filter(i => i.isCompleted).length}/{items.length}</Text>
                            </View>
                            {items.map(subj => (
                                <TouchableOpacity
                                    key={subj.id}
                                    style={[styles.subjectCard, subj.isCompleted && styles.subjectCardCompleted]}
                                    onPress={() => {
                                        setEditingTopic(subj);
                                        setQCount(subj.solvedQuestions.toString());
                                        setModalVisible(true);
                                    }}
                                >
                                    <View style={styles.row}>
                                        <TouchableOpacity onPress={() => toggleComplete(subj)} style={{ marginRight: 12 }}>
                                            {subj.isCompleted ? <CheckCircle2 size={20} color="#10b981" /> : <Circle size={20} color="#94a3b8" />}
                                        </TouchableOpacity>
                                        <View>
                                            <Text style={[styles.subjectName, subj.isCompleted && styles.subjectNameCompleted]}>{subj.name}</Text>
                                            <Text style={styles.subjectSub}>{subj.solvedQuestions} Soru Çözüldü</Text>
                                        </View>
                                    </View>
                                    <ChevronRight size={16} color="#64748b" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    );
                })}
                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Edit Modal */}
            <Modal visible={isModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingTopic?.name}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}><X size={24} color="#94a3b8" /></TouchableOpacity>
                        </View>

                        <Text style={styles.modalSub}>Genel Soru Sayısı</Text>
                        <TextInput style={styles.input} keyboardType="numeric" value={qCount} onChangeText={setQCount} placeholder="Toplam Çözülen..." placeholderTextColor="#475569" />

                        <View style={styles.rowBetween}>
                            <View style={{ flex: 1, marginRight: 8 }}>
                                <Text style={[styles.modalSub, { color: '#10b981' }]}>Doğru Sayısı</Text>
                                <TextInput style={styles.input} keyboardType="numeric" value={tCorrect} onChangeText={setTCorrect} placeholder="0" placeholderTextColor="#475569" />
                            </View>
                            <View style={{ flex: 1, marginLeft: 8 }}>
                                <Text style={[styles.modalSub, { color: '#f43f5e' }]}>Yanlış Sayısı</Text>
                                <TextInput style={styles.input} keyboardType="numeric" value={tWrong} onChangeText={setTWrong} placeholder="0" placeholderTextColor="#475569" />
                            </View>
                        </View>

                        <Text style={[styles.modalSub, { color: '#3b82f6' }]}>Çözüm Süresi (Dakika)</Text>
                        <TextInput style={styles.input} keyboardType="numeric" value={tDuration} onChangeText={setTDuration} placeholder="Örn: 45" placeholderTextColor="#475569" />

                        <TouchableOpacity style={styles.modalSaveBtn} onPress={saveTopicStats}>
                            <Text style={styles.modalSaveText}>KAYDET</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#020617',
        paddingTop: 60,
    },
    flex1: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    headerTitle: {
        color: '#f8fafc',
        fontSize: 24,
        fontWeight: '900',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3b82f6',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '900',
        marginLeft: 4,
    },
    scrollContent: {
        paddingHorizontal: 24,
    },
    tagsScroll: {
        marginBottom: 24,
    },
    tagBadge: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    tagText: {
        color: '#94a3b8',
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    bulkBox: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 20,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    label: {
        color: '#94a3b8',
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
        marginBottom: 12,
    },
    tagSelect: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginRight: 8,
        marginBottom: 8,
    },
    tagSelectActive: {
        backgroundColor: '#3b82f6',
    },
    tagSelectText: {
        color: '#94a3b8',
        fontSize: 10,
        fontWeight: 'bold',
    },
    tagSelectTextActive: {
        color: '#fff',
    },
    textArea: {
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 12,
        color: '#f8fafc',
        padding: 16,
        height: 120,
        textAlignVertical: 'top',
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cancelBtn: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
    },
    cancelBtnText: {
        color: '#94a3b8',
        fontSize: 12,
        fontWeight: '900',
    },
    saveBtn: {
        flex: 2,
        backgroundColor: '#3b82f6',
        borderRadius: 12,
        alignItems: 'center',
        paddingVertical: 14,
    },
    saveBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
    },
    categoryBlock: {
        marginBottom: 24,
    },
    categoryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
        marginBottom: 12,
    },
    categoryTitle: {
        color: '#3b82f6',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    categoryCount: {
        color: '#64748b',
        fontSize: 10,
        fontWeight: '900',
    },
    subjectCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 16,
        borderRadius: 16,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    subjectCardCompleted: {
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
    },
    subjectName: {
        color: '#f8fafc',
        fontSize: 14,
        fontWeight: '900',
    },
    subjectNameCompleted: {
        textDecorationLine: 'line-through',
        color: '#10b981',
    },
    subjectSub: {
        color: '#64748b',
        fontSize: 9,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: 24,
    },
    modalContent: {
        backgroundColor: '#0f172a',
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        color: '#f8fafc',
        fontSize: 18,
        fontWeight: '900',
        flex: 1,
    },
    modalSub: {
        color: '#94a3b8',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    input: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        color: '#f8fafc',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        marginBottom: 16,
        fontSize: 16,
        fontWeight: 'bold',
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalSaveBtn: {
        backgroundColor: '#3b82f6',
        borderRadius: 12,
        alignItems: 'center',
        paddingVertical: 16,
        marginTop: 8,
    },
    modalSaveText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 1,
    }
});
