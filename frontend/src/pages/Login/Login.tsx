import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Alert } from 'antd';
import { login, verifyOtp } from '../../api/auth.api';
import { useAuth } from '../../context/AuthContext';
import styles from './Login.module.scss';

interface LoginFormValues {
  username: string;
  password: string;
}

interface OtpFormValues {
  code: string;
}

export function Login() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const auth = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');

  async function submitLogin(values: LoginFormValues) {
    setError('');
    setLoading(true);
    try {
      const response = await login(values);
      setUserId(response.userId);
    } catch {
      setError(t('invalidCredentials'));
    } finally {
      setLoading(false);
    }
  }

  async function submitOtp(values: OtpFormValues) {
    setError('');
    setLoading(true);
    try {
      const response = await verifyOtp({ userId, code: values.code });
      auth.login(response.access_token);
      navigate('/proveedores');
    } catch {
      setError(t('invalidOtp'));
    } finally {
      setLoading(false);
    }
  }

  if (userId) {
    return (
      <div className={styles.loginPage}>
        <Card
          title={t('otpTitle')}
          className={styles.loginCard}
        >
          {error && (
            <Alert
              type="error"
              message={error}
              className={styles.loginError}
            />
          )}
          <Alert
            type="info"
            message={t('otpSent')}
            className={styles.loginError}
          />
          <Form
            layout="vertical"
            onFinish={submitOtp}
          >
            <Form.Item
              label={t('otpCode')}
              name="code"
              rules={[{ required: true }]}
            >
              <Input maxLength={6} />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
              >
                {t('verify')}
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.loginPage}>
      <Card
        title={t('title')}
        className={styles.loginCard}
      >
        {error && (
          <Alert
            type="error"
            message={error}
            className={styles.loginError}
          />
        )}
        <Form
          layout="vertical"
          onFinish={submitLogin}
        >
          <Form.Item
            label={t('username')}
            name="username"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label={t('password')}
            name="password"
            rules={[{ required: true }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
            >
              {t('submit')}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
