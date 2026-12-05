// index.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'
// 在页面代码中直接 require
const liteparse = require('../../libs/liteparse_wasm.js');

Page({
  data: {
    motto: 'Hello World',
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '',
    },
    hasUserInfo: false,
    canIUseGetUserProfile: wx.canIUse('getUserProfile'),
    canIUseNicknameComp: wx.canIUse('input.type.nickname'),
  },

  // ==========================================
  // 新增：WASM 测试代码放在这里
  // ==========================================
  // onLoad() {
  //   if (typeof WXWebAssembly === 'undefined') {
  //     wx.showToast({ title: '当前环境不支持 WASM', icon: 'none' });
  //     return;
  //   }

  //   wx.showLoading({ title: '加载 WASM 中...' });

  //   WXWebAssembly.instantiate('/wasm/add.wasm', {}).then(result => {
  //     wx.hideLoading();
  //     const exports = result.instance.exports;
  //     console.log('WASM 实例化成功！导出的方法：', exports);

  //     if (exports.add) {
  //       const sum = exports.add(15, 27); 
  //       console.log('WASM 计算结果 15 + 27 =', sum);
  //       wx.showModal({
  //         title: 'WASM 实验成功',
  //         content: `WASM 计算 15 + 27 的结果是：${sum}`,
  //         showCancel: false
  //       });
  //     }
  //   }).catch(err => {
  //     wx.hideLoading();
  //     console.error('WASM 加载失败：', err);
  //     wx.showToast({ title: '加载失败，查看控制台', icon: 'none' });
  //   });
  // },
    async onLoad() {
      console.log('开始加载 liteparse...');
      
      try {
        // 1. 引入我们刚刚手动修改过的包
        const liteparse = require('../../libs/liteparse_wasm.js');
        
        console.log('成功 require 包，准备初始化...');

        // 2. 尝试调用它的初始化函数（通常 wasm-bindgen 生成的都是 init 或 default）
        if (typeof liteparse.default === 'function') {
          await liteparse.default(); // 初始化 WASM
        } else if (typeof liteparse.init === 'function') {
          await liteparse.init();
        }

        console.log('liteparse WASM 初始化成功！');

      } catch (error) {
        console.error('liteparse 初始化失败，报错如下：');
        console.error(error);
      }
    },
  // ==========================================
  // 新增结束
  // ==========================================
  
  bindViewTap() {
    wx.navigateTo({
      url: '../logs/logs'
    })
  },
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    const { nickName } = this.data.userInfo
    this.setData({
      "userInfo.avatarUrl": avatarUrl,
      hasUserInfo: nickName && avatarUrl && avatarUrl !== defaultAvatarUrl,
    })
  },
  onInputChange(e) {
    const nickName = e.detail.value
    const { avatarUrl } = this.data.userInfo
    this.setData({
      "userInfo.nickName": nickName,
      hasUserInfo: nickName && avatarUrl && avatarUrl !== defaultAvatarUrl,
    })
  },
  getUserProfile(e) {
    // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认，开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
    wx.getUserProfile({
      desc: '展示用户信息', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
      success: (res) => {
        console.log(res)
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        })
      }
    })
  },
})
