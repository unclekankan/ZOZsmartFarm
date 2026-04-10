<template>
  <div class="login_container">
    <!-- 动态背景粒子效果 -->
    <div class="bg-particles"></div>
    
    <!-- 装饰性光晕 -->
    <div class="glow"></div>
    
    <el-row class="login-row">
      <el-col :span="24" :xs="24" class="login-col">
        <el-form class="login-form" @keyup.enter="handleLogin">
          <!-- Logo区域 -->
          <div class="logo-area">
            <div class="logo-icon">
              <svg viewBox="0 0 48 48" width="48" height="48">
                <path fill="#00d4ff" d="M24 4L4 14v20l20 10 20-10V14L24 4z" opacity="0.8"/>
                <path fill="#fff" d="M24 8L8 16v16l16 8 16-8V16L24 8z" opacity="0.9"/>
                <circle cx="24" cy="24" r="6" fill="#00d4ff"/>
              </svg>
            </div>
            <h2 class="title">ZOZ智慧农场</h2>
            <p class="subtitle">智慧农场监测平台</p>
          </div>
          
          <!-- 表单区域 -->
          <div class="form-area">
            <el-form-item>
              <el-input 
                v-model="username" 
                placeholder="用户名 / 手机号"
                prefix-icon="User"
                size="large"
                class="custom-input"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-input 
                v-model="password" 
                type="password" 
                placeholder="密码"
                prefix-icon="Lock"
                size="large"
                class="custom-input"
                show-password
              ></el-input>
            </el-form-item>
            
            <div class="form-options">
              <el-checkbox v-model="remember">记住密码</el-checkbox>
              <span class="forgot-pwd">忘记密码？</span>
            </div>
            
            <el-form-item>
              <el-button 
                type="primary" 
                class="login-btn" 
                @click="handleLogin"
                :loading="loading"
              >
                {{ loading ? '登录中...' : '登 录' }}
              </el-button>
            </el-form-item>
            
            <div class="register-tip">
              还没有账号？<span class="register-link">立即注册</span>
            </div>
          </div>
          
          <!-- 底部装饰 -->
          <div class="footer-decor">
            <span class="decor-line"></span>
            <span class="decor-text">© 2026 ZOZ智慧农场</span>
            <span class="decor-line"></span>
          </div>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

let username = ref('')
let password = ref('')
let remember = ref(false)
let loading = ref(false)

const handleLogin = async () => {
  if (!username.value || !password.value) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  
  loading.value = true
  
  // 模拟登录请求
  setTimeout(() => {
    loading.value = false
    ElMessage.success('登录成功')
    // 这里进行页面跳转
    // router.push('/map')
  }, 1500)
}
</script>

<style scoped lang="scss">
.login_container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100%;
  overflow: hidden;
  background: url('../assets/images/地球.jpg') no-repeat center center;
  background-size: cover;
  
  // 背景粒子效果
  .bg-particles {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: 
      radial-gradient(circle at 20% 80%, rgba(0, 212, 255, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(0, 212, 255, 0.08) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(0, 212, 255, 0.05) 0%, transparent 50%);
    pointer-events: none;
  }
  
  // 光晕效果
  .glow {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 60%;
    height: 60%;
    background: radial-gradient(ellipse at center, rgba(0, 212, 255, 0.15) 0%, transparent 70%);
    filter: blur(60px);
    pointer-events: none;
  }
  
  .login-row {
    margin-left: 70vw;
    width: 100%;
    display: flex;
    justify-content: center;
    z-index: 1;
  }
  
  .login-col {
    display: flex;
    justify-content: center;
  }
  
  .login-form {
    width: 450px;
    padding: 40px 35px 30px;
    background: rgba(15, 25, 45, 0.85);
    backdrop-filter: blur(20px);
    border-radius: 24px;
    border: 1px solid rgba(0, 212, 255, 0.3);
    box-shadow: 
      0 25px 50px -12px rgba(0, 0, 0, 0.5),
      0 0 0 1px rgba(0, 212, 255, 0.1) inset,
      0 0 30px rgba(0, 212, 255, 0.1);
    transition: all 0.3s ease;
    
    &:hover {
      border-color: rgba(0, 212, 255, 0.5);
      box-shadow: 
        0 30px 60px -12px rgba(0, 0, 0, 0.6),
        0 0 0 1px rgba(0, 212, 255, 0.2) inset,
        0 0 40px rgba(0, 212, 255, 0.15);
    }
    
    // Logo区域
    .logo-area {
      text-align: center;
      margin-bottom: 30px;
      
      .logo-icon {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        width: 70px;
        height: 70px;
        background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(0, 150, 200, 0.1));
        border-radius: 20px;
        margin-bottom: 15px;
        animation: float 3s ease-in-out infinite;
        
        svg {
          filter: drop-shadow(0 0 10px rgba(0, 212, 255, 0.5));
        }
      }
      
      .title {
        font-size: 28px;
        font-weight: 600;
        margin: 0 0 8px 0;
        background: linear-gradient(135deg, #fff, #00d4ff);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        letter-spacing: 1px;
      }
      
      .subtitle {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.6);
        margin: 0;
        letter-spacing: 2px;
      }
    }
    
    // 表单区域
    .form-area {
      margin-bottom: 25px;
      
      .custom-input {
        :deep(.el-input__wrapper) {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(0, 212, 255, 0.2);
          border-radius: 12px;
          box-shadow: none;
          transition: all 0.3s ease;
          
          &:hover {
            border-color: rgba(0, 212, 255, 0.5);
            background: rgba(255, 255, 255, 0.12);
          }
          
          &.is-focus {
            border-color: #00d4ff;
            box-shadow: 0 0 0 2px rgba(0, 212, 255, 0.2);
          }
        }
        
        :deep(.el-input__inner) {
          color: #fff;
          font-size: 14px;
          height: 44px;
          
          &::placeholder {
            color: rgba(255, 255, 255, 0.4);
          }
        }
        
        :deep(.el-input__prefix) {
          color: rgba(0, 212, 255, 0.6);
          margin-right: 8px;
        }
      }
      
      .form-options {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: -5px 0 20px 0;
        
        :deep(.el-checkbox) {
          --el-checkbox-text-color: rgba(255, 255, 255, 0.7);
          
          .el-checkbox__inner {
            background: rgba(255, 255, 255, 0.1);
            border-color: rgba(0, 212, 255, 0.3);
          }
          
          .el-checkbox__label {
            color: rgba(255, 255, 255, 0.7);
          }
        }
        
        .forgot-pwd {
          color: rgba(0, 212, 255, 0.8);
          font-size: 13px;
          cursor: pointer;
          transition: color 0.3s;
          
          &:hover {
            color: #00d4ff;
          }
        }
      }
      
      .login-btn {
        width: 100%;
        height: 46px;
        font-size: 16px;
        font-weight: 600;
        letter-spacing: 4px;
        background: linear-gradient(135deg, #00d4ff, #0099cc);
        border: none;
        border-radius: 12px;
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 212, 255, 0.3);
        }
        
        &:active {
          transform: translateY(0);
        }
      }
      
      .register-tip {
        text-align: center;
        margin-top: 20px;
        color: rgba(255, 255, 255, 0.5);
        font-size: 13px;
        
        .register-link {
          color: #00d4ff;
          cursor: pointer;
          margin-left: 5px;
          transition: color 0.3s;
          
          &:hover {
            color: #33ddff;
            text-decoration: underline;
          }
        }
      }
    }
    
    // 底部装饰
    .footer-decor {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 15px;
      margin-top: 25px;
      
      .decor-line {
        width: 30px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.5), transparent);
      }
      
      .decor-text {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.3);
      }
    }
  }
  
  // 浮动动画
  @keyframes float {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-5px);
    }
  }
  
  // 响应式
  @media (max-width: 768px) {
    .login-form {
      width: 90%;
      padding: 30px 25px;
      margin: 0 20px;
      
      .logo-area .title {
        font-size: 24px;
      }
      
      .form-area .login-btn {
        height: 42px;
        font-size: 14px;
      }
    }
  }
}

// 全局样式覆盖
:deep(.el-form-item) {
  margin-bottom: 22px;
}
</style>