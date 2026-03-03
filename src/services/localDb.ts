import AsyncStorage from '@react-native-async-storage/async-storage';

const DB_PREFIX = 'mindvault_';

export const localDb = {
    // Generic methods
    async save(key: string, data: any) {
        await AsyncStorage.setItem(DB_PREFIX + key, JSON.stringify(data));
    },

    async get<T>(key: string): Promise<T | null> {
        const data = await AsyncStorage.getItem(DB_PREFIX + key);
        return data ? JSON.parse(data) : null;
    },

    // User Profile
    async getUserProfile() {
        return (await this.get<any>('profile')) || {
            displayName: 'Kullanıcı',
            photoURL: '',
            dailyGoalHours: 4,
            currentStreak: 0,
            longestStreak: 0,
            theme: 'ocean',
            createdAt: Date.now(),
            totalStudyMinutes: 0
        };
    },

    async updateUserProfile(data: any) {
        const current = await this.getUserProfile();
        await this.save('profile', { ...current, ...data });
    },

    // Study Sessions
    async getStudySessions() {
        return (await this.get<any[]>('sessions')) || [];
    },

    async addStudySession(session: any) {
        const sessions = await this.getStudySessions();
        sessions.push({ ...session, id: Date.now().toString() });
        await this.save('sessions', sessions);

        // Update total minutes in profile
        const profile = await this.getUserProfile();
        profile.totalStudyMinutes += session.duration;
        await this.updateUserProfile(profile);
    },

    // Notes
    async getNotes() {
        return (await this.get<any[]>('notes')) || [];
    },

    async addNote(note: any) {
        const notes = await this.getNotes();
        notes.push({ ...note, id: Date.now().toString(), createdAt: Date.now() });
        await this.save('notes', notes);
    },

    // Goals
    async getGoals() {
        return (await this.get<any[]>('goals')) || [];
    },

    async updateGoal(goal: any) {
        const goals = await this.getGoals();
        const index = goals.findIndex((g: any) => g.id === goal.id);
        if (index !== -1) {
            goals[index] = goal;
        } else {
            goals.push({ ...goal, id: Date.now().toString() });
        }
        await this.save('goals', goals);
    },

    // Schedule
    async getSchedule() {
        return (await this.get<any[]>('schedule')) || [];
    },

    async addScheduleItem(item: any) {
        const schedule = await this.getSchedule();
        schedule.push({ ...item, id: Date.now().toString(), completed: false });
        await this.save('schedule', schedule);
    },

    async updateScheduleItem(id: string, completed: boolean) {
        const schedule = await this.getSchedule();
        const index = schedule.findIndex((s: any) => s.id === id);
        if (index !== -1) {
            schedule[index].completed = completed;
            await this.save('schedule', schedule);
        }
    },

    async deleteScheduleItem(id: string) {
        const schedule = await this.getSchedule();
        await this.save('schedule', schedule.filter((s: any) => s.id !== id));
    },

    // Subjects Tags (Categories/Courses)
    async getSubjectTags() {
        return (await this.get<any[]>('subject_tags')) || [];
    },

    async addSubjectTag(name: string) {
        const tags = await this.getSubjectTags();
        if (!tags.find(t => t.name === name)) {
            tags.push({ id: Date.now().toString(), name, createdAt: Date.now() });
            await this.save('subject_tags', tags);
        }
    },

    async deleteSubjectTag(name: string) {
        // Delete tag
        const tags = await this.getSubjectTags();
        await this.save('subject_tags', tags.filter(t => t.name !== name));

        // Delete all subjects in this category
        const subjects = await this.getSubjects();
        await this.save('subjects', subjects.filter(s => s.category !== name));
    },

    // Subjects
    async getSubjects() {
        return (await this.get<any[]>('subjects')) || [];
    },

    async addSubject(subject: any) {
        const subjects = await this.getSubjects();
        subjects.push({ ...subject, id: Date.now().toString(), createdAt: Date.now(), solvedQuestions: 0, hasSolved: false, isCompleted: false });
        await this.save('subjects', subjects);
    },

    async bulkAddSubjects(names: string[], category: string) {
        const subjects = await this.getSubjects();
        const now = Date.now();
        names.forEach((name, i) => {
            subjects.push({
                id: (now + i).toString(),
                name,
                category,
                isCompleted: false,
                solvedQuestions: 0,
                hasSolved: false,
                createdAt: now + i
            });
        });
        await this.save('subjects', subjects);
    },

    async updateSubject(id: string, data: any) {
        const subjects = await this.getSubjects();
        const index = subjects.findIndex((s: any) => s.id === id);
        if (index !== -1) {
            subjects[index] = { ...subjects[index], ...data };
            await this.save('subjects', subjects);
        }
    },

    async deleteSubject(id: string) {
        const subjects = await this.getSubjects();
        await this.save('subjects', subjects.filter((s: any) => s.id !== id));
    },

    // Exams
    async getExams() {
        return (await this.get<any[]>('exams')) || [];
    },

    async addExam(exam: any) {
        const exams = await this.getExams();
        exams.push({ ...exam, id: Date.now().toString(), createdAt: Date.now() });
        await this.save('exams', exams);
    },

    async deleteExam(id: string) {
        const exams = await this.getExams();
        await this.save('exams', exams.filter((e: any) => e.id !== id));
    },

    // Pomodoro Settings
    async getPomodoroSettings() {
        return (await this.get<any>('pomo_settings')) || {
            focusTime: 25,
            shortBreak: 5,
            longBreak: 15,
            longBreakInterval: 4
        };
    },

    async updatePomodoroSettings(settings: any) {
        await this.save('pomo_settings', settings);
    }
};
