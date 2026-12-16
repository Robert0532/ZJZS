# ZJZS 部署说明（111.228.23.195:3001）

## 访问地址

- http://111.228.23.195:3001/
- 默认管理员：`admin` / `123456`
- 业务账号（默认密码 `123`）：`szjsc`、`scyx`、`sgly`、`swcg`、`sjgl`、`pqjy`、`zybz`

## 服务器目录（/ZJZS）

| 路径 | 说明 |
|---|---|
| `/ZJZS/app.jar` | Spring Boot 后端（端口 3001，同端口托管前端静态页） |
| `/ZJZS/static/` | 前端 `dist` 构建产物（index.html、assets、cockpit.html、business.html 等） |
| `/var/log/zjzs.log` | 应用日志 |

## 服务管理（systemd）

```bash
systemctl status zjzs
systemctl restart zjzs
systemctl stop zjzs
tail -50 /var/log/zjzs.log
```

Unit 文件：`/etc/systemd/system/zjzs.service`（`Restart=always`，已 enable 开机自启）。

## 数据库

- 本机 MySQL 8.0，库名 `ZJZS`
- 应用账号：`app` / `Zjzs@2026#Db`（仅授权 `ZJZS.*`，不要用 root 跑应用）
- 连接串：`jdbc:mysql://127.0.0.1:3306/ZJZS?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Shanghai...`

```bash
mysql -uroot ZJZS -e "SELECT COUNT(*) FROM sys_user;"
```

## 架构说明

- 单 `java -jar` 进程监听 3001，根路径出前端 SPA，`/api/**` 出接口。
- `WebConfig`：仅给 `@RestController` 加 `/api` 前缀；拦截器仅拦 `/api/**`；静态资源 `/**` 带 SPA fallback（排除 `api/`）。
- 已开启 HTTP 压缩（`server.compression`），cockpit.html 由 1.8MB 压缩到约 560KB 传输。
- 前端构建：`cd frontend && npm run build`，产物覆盖到 `/ZJZS/static/`。

## 更新步骤

1. 后端：本地 `mvn -B -DskipTests clean package`，上传 `backend/target/rbac-skeleton-1.0.0.jar` 覆盖 `/ZJZS/app.jar`，`systemctl restart zjzs`。
2. 前端：本地 `npm run build`，将 `dist/` 内容上传解压覆盖 `/ZJZS/static/`（无需重启，静态文件即时生效；index.html 未被长缓存）。

## 上线前建议

- 修改服务器 root 密码，限制 22 端口来源 IP
- 修改 `app.jwt.secret`（当前为仓库默认值）
- 修改管理员 `admin` 及各业务账号默认密码
