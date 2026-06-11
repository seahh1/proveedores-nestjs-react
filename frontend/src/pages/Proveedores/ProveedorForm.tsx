import { Form, Input, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { TipoPersona, type ProveedorFormValues } from '../../types/proveedor';
import type { FormInstance } from 'antd';

interface ProveedorFormProps {
  form: FormInstance<ProveedorFormValues>;
  onFinish: (values: ProveedorFormValues) => void;
}

export function ProveedorForm({ form, onFinish }: ProveedorFormProps) {
  const { t } = useTranslation('proveedores');
  const tipoPersona = Form.useWatch('tipoPersona', form);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{ tipoPersona: TipoPersona.FISICA }}
    >
      <Form.Item
        label={t('tipoPersona')}
        name="tipoPersona"
        rules={[{ required: true }]}
      >
        <Select
          options={[
            { value: TipoPersona.FISICA, label: t('fisica') },
            { value: TipoPersona.MORAL, label: t('moral') },
          ]}
        />
      </Form.Item>
      <Form.Item
        label={t('nombreOrazonSocial')}
        name="nombreOrazonSocial"
        rules={[{ required: true }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label={t('rfc')}
        name="rfc"
        rules={[{ required: true }]}
      >
        <Input />
      </Form.Item>
      {tipoPersona === TipoPersona.MORAL && (
        <Form.Item
          label={t('representanteLegal')}
          name="representanteLegal"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
      )}
      <Form.Item
        label={t('email')}
        name="email"
        rules={[{ required: true, type: 'email' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label={t('telefono')}
        name="telefono"
        rules={[{ required: true }]}
      >
        <Input />
      </Form.Item>
    </Form>
  );
}
