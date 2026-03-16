<template>
    <div class="auth-container">
        <div class="auth-panel">
            <div class="auth-header">
                <font-awesome-icon icon="user-secret" class="auth-icon" />
                <h2>{{ isRegistering ? 'REGISTRO DE OPERADOR' : 'ACESSO RESTRITO' }}</h2>
            </div>

            <form @submit.prevent="handleSubmit" class="auth-form">
                <div class="input-group">
                    <label>ID DO OPERADOR</label>
                    <input type="text" v-model="formData.username" required autocomplete="off" />
                </div>

                <div class="input-group">
                    <label>CHAVE DE ACESSO</label>
                    <input type="password" v-model="formData.password" required />
                </div>

                <template v-if="isRegistering">
                    <div class="input-group">
                        <label>NÍVEL DE ACESSO (1-3)</label>
                        <input type="number" min="1" max="3" v-model="formData.accessLevel" required />
                    </div>
                    <div class="input-group">
                        <label>FUNÇÃO TÁTICA</label>
                        <select v-model="formData.role">
                            <option value="VISITANTE">VISITANTE</option>
                            <option value="MORADOR">MORADOR</option>
                        </select>
                    </div>
                </template>

                <div v-if="errorMessage" class="error-box">{{ errorMessage }}</div>
                <div v-if="successMessage" class="success-box">{{ successMessage }}</div>

                <button type="submit" class="btn-submit" :disabled="isLoading">
                    {{ isLoading ? 'PROCESSANDO...' : (isRegistering ? 'AUTORIZAR REGISTRO' : 'INICIAR SESSÃO') }}
                </button>
            </form>

            <div class="auth-footer">
                <button type="button" class="btn-toggle" @click="toggleMode">
                    {{ isRegistering ? 'VOLTAR PARA LOGIN' : 'SOLICITAR NOVO ACESSO' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import api from '../api'; // Importando nosso Axios configurado

const router = useRouter();
const authStore = useAuthStore();

const isRegistering = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const formData = ref({ username: '', password: '', accessLevel: 1, role: 'VISITANTE' });

const toggleMode = () => {
    isRegistering.value = !isRegistering.value;
    errorMessage.value = '';
    successMessage.value = '';
    formData.value.password = '';
};

const handleSubmit = async () => {
    isLoading.value = true;
    errorMessage.value = '';
    successMessage.value = '';

    if (isRegistering.value) {
        try {
            // Disparo do registro via Axios
            await api.post('/auth/register', {
                username: formData.value.username,
                password: formData.value.password,
                role: formData.value.role,
                accessLevel: formData.value.accessLevel
            });

            successMessage.value = 'Operador registrado. Prossiga com o login.';
            setTimeout(() => {
                isRegistering.value = false;
                formData.value.password = '';
                successMessage.value = '';
            }, 2000);
        } catch (error) {
            errorMessage.value = error.response?.data?.message || 'Erro ao registrar operador.';
        }
    } else {
        // Disparo do login (que chama o Axios lá no authStore.js)
        const success = await authStore.login(formData.value.username, formData.value.password);
        if (success) {
            router.push('/dashboard');
        } else {
            errorMessage.value = authStore.authError || 'Falha na autenticação.';
        }
    }

    isLoading.value = false;
};
</script>

<style scoped>
/* O CSS permanece exatamente o mesmo brutalista de antes */
.auth-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    width: 100%;
}

.auth-panel {
    background: var(--bg-panel);
    border: 1px solid var(--bg-panel-border);
    padding: 30px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.8), inset 0 0 10px rgba(0, 255, 65, 0.05);
}

.auth-header {
    text-align: center;
    margin-bottom: 30px;
    border-bottom: 1px solid var(--bg-panel-border);
    padding-bottom: 15px;
}

.auth-icon {
    font-size: 2rem;
    color: var(--color-nominal);
    margin-bottom: 10px;
}

.auth-header h2 {
    font-family: var(--font-mono);
    color: var(--color-text-main);
    letter-spacing: 2px;
    font-size: 1.2rem;
}

.auth-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.input-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.input-group label {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--color-text-muted);
}

.input-group input,
.input-group select {
    background: var(--bg-dark);
    border: 1px solid var(--bg-panel-border);
    color: var(--color-nominal);
    padding: 10px;
    font-family: var(--font-mono);
    outline: none;
    transition: border-color 0.2s;
}

.input-group input:focus,
.input-group select:focus {
    border-color: var(--color-nominal);
}

.btn-submit {
    background: var(--color-nominal);
    color: var(--bg-dark);
    border: none;
    padding: 12px;
    font-family: var(--font-mono);
    font-weight: bold;
    cursor: pointer;
    margin-top: 10px;
    transition: opacity 0.2s;
}

.btn-submit:hover {
    opacity: 0.8;
}

.btn-submit:disabled {
    background: var(--color-text-muted);
    cursor: not-allowed;
}

.error-box {
    background: rgba(255, 0, 60, 0.1);
    color: var(--color-critical);
    border: 1px solid var(--color-critical);
    padding: 10px;
    font-family: var(--font-mono);
    font-size: 0.85rem;
    text-align: center;
}

.success-box {
    background: rgba(0, 255, 65, 0.1);
    color: var(--color-nominal);
    border: 1px solid var(--color-nominal);
    padding: 10px;
    font-family: var(--font-mono);
    font-size: 0.85rem;
    text-align: center;
}

.auth-footer {
    margin-top: 20px;
    text-align: center;
}

.btn-toggle {
    background: transparent;
    border: none;
    color: var(--color-text-muted);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    cursor: pointer;
    text-decoration: underline;
}

.btn-toggle:hover {
    color: var(--color-text-main);
}
</style>