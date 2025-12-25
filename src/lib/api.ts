
export const api = {
    base: '/api/v1',
    async register(username: string, displayName: string, password: string) {
        const r = await fetch(`${this.base}/auth/register`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({username, displayName, password}) })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    },
    async login(username: string, password: string) {
        const r = await fetch(`${this.base}/auth/login`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({username, password}) })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    },
    async me(token: string) {
        const r = await fetch(`${this.base}/users/me`, { headers: { Authorization: `Bearer ${token}` } })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    },
    async getConversations(token: string) {
        const r = await fetch(`${this.base}/conversations`, {
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
        })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    },
    async createConversation(token: string, name: string) {
        const r = await fetch(`${this.base}/conversations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({"direct":true,"memberIds":[]})
        })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    },
    async deleteConversation(token: string, conversationId: string) {
        const r = await fetch(`${this.base}/conversations/${conversationId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
            // body: JSON.stringify({"direct":true,"memberIds":[]})
        })
        if (!r.ok) throw new Error(await r.text())
        const text = await r.text()
        return text ? JSON.parse(text) : {}

    },
    async sendMessage(token: string, conversationId: string, content: string) {
        const r = await fetch(`${this.base}/conversations/${conversationId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ content })
        })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    },
    async messages(token: string, conversationId: string) {
        const r = await fetch(`${this.base}/conversations/${conversationId}/messages?limit=50`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        if (!r.ok) throw new Error(await r.text())
        return r.json()
    }
}
