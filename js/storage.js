class Storage {
    static get(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    }

    static save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    static add(key, item) {
        const data = this.get(key);
        data.push(item);
        this.save(key, data);
    }

    static update(key, id, updatedItem) {
        const data = this.get(key);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updatedItem };
            this.save(key, data);
        }
    }

    static delete(key, id) {
        const data = this.get(key);
        const newData = data.filter(item => item.id !== id);
        this.save(key, newData);
    }
}
