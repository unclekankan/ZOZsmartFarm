<template>
<div class="login_container">
  <el-row>
    <el-col :span="23" :xs="0"></el-col>
    <el-col :span="1" :xs="24">
        <el-form class="login">
        <h2 style="margin: 5px; text-align: center">登录</h2>
        <h3 style="margin: 5px; text-align: center">欢迎使用ZOZ智慧农场监测平台</h3>
          <el-form-item label="用户名" label-width="80px">
            <el-input v-model="username" placeholder="请输入用户名"></el-input>
          </el-form-item>
          <el-form-item label="密码" label-width="80px">
            <el-input v-model="password" type="password" placeholder="请输入密码"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" class="lobtn" @click="handleLogin">登录</el-button>
          </el-form-item>
        </el-form>
    </el-col>
  </el-row>
</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
let username = ref('')
let password = ref('')
const handleLogin = () => {
  // 模拟登录成功后跳转到地图页面
  // 这里可以使用 Vue Router 进行页面跳转，例如：
  // router.push('/map')
}
</script>

<style scoped> 
  .login_container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    width: 100%;
    background-image: url('/image/地球.jpg');
    background-size: cover;
  }
  .login{
    width: 25vw;
    margin-top: 10vh;
    padding: 1vh 3vh 1vh 3vh;
    box-shadow: 0 0 10px rgba(12, 131, 174, 0.1);
    border-radius: 10px;
    background-color: #ffffffb4;
  }
  .lobtn{
    width: 100%;
  }
</style>