import { ButtonItem, DropdownItem, PanelSection, PanelSectionRow, TextField } from "decky-frontend-lib";
import { useEffect, useState } from "react";
import { BsCloudFill } from "react-icons/bs";
import Container from "../components/Container";
import { PageProps } from "../helpers/types";
import { ApiClient } from "../helpers/apiClient";
import { Translator } from "../helpers/translator"
import { Toast } from "../helpers/toast";

/**
 * Generic WebDAV configuration, rendered as a normal in-page form instead
 * of a modal. This avoids the Big Picture modal getting stuck (no dismiss
 * button / no focusable inputs) and lets TextField reliably open the Steam
 * on-screen keyboard for typing.
 *
 * Any standard WebDAV endpoint works here — pick your provider by filling in
 * its endpoint URL (see PROVIDERS below for the common ones).
 */
/** Well-known WebDAV endpoints, offered as one-tap presets. */
const PROVIDERS: { label: string; url: string }[] = [
  { label: "Nutstore (坚果云)", url: "https://dav.jianguoyun.com/dav/" },
  { label: "TeraCloud (Terabox)", url: "https://webdav.teracloud.jp/dav/" },
  { label: "InfiniCLOUD", url: "https://webdav.infini-cloud.net/dav/" },
  { label: "ownCloud / Nextcloud", url: "https://example.com/remote.php/webdav/" },
  { label: "Synology NAS", url: "https://example.com:5006/" },
  { label: "Custom", url: "" },
];

export default function ConfigureBackendPage({ serverApi }: PageProps<{}>) {
  const [provider, setProvider] = useState<string | undefined>(undefined);
  const [url, setUrl] = useState("");
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ApiClient.getCloudBackend().then((e) => setProvider(e ?? "N/A"));
  }, []);

  const handleSave = async () => {
    if (!url || !user || !password) {
      Toast.toast(Translator.translate("nutstore.fail") + "：" + Translator.translate("webdav.missing"));
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      Toast.toast(Translator.translate("nutstore.fail") + "：" + Translator.translate("webdav.badurl"));
      return;
    }
    setLoading(true);
    try {
      const res = await serverApi.callPluginMethod<{ url: string; user: string; password: string }, string>(
        "setup_webdav",
        { url, user, password }
      );
      setLoading(false);
      if (res.success) {
        Toast.toast(Translator.translate("nutstore.success"));
        ApiClient.getCloudBackend().then((e) => setProvider(e ?? "N/A"));
      } else {
        const errMsg = String(res.result);
        if (errMsg.includes("RCLONE_MISSING")) {
          Toast.toast("配置失败：插件缺少 rclone 程序，请重新安装插件包（需包含 bin/rclone）");
        } else {
          Toast.toast(Translator.translate("nutstore.fail") + "：" + errMsg);
        }
      }
    } catch (e) {
      setLoading(false);
      Toast.toast(Translator.translate("nutstore.fail") + "：" + String(e));
    }
  };

  return (
    <Container title={Translator.translate("nutstore.title")}>
      <PanelSection>
        <strong>{Translator.translate("currently.using")}: {provider}</strong>
      </PanelSection>
      <PanelSection>
        <p style={{ whiteSpace: "pre-wrap", margin: "0 0 12px 0" }}>{Translator.translate("nutstore.desc")}</p>
        <PanelSectionRow>
          <TextField
            label={Translator.translate("nutstore.url")}
            value={url}
            placeholder="https://your-server.example.com/dav/"
            onChange={(e) => setUrl(e.target.value)}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <DropdownItem
            label={Translator.translate("webdav.preset")}
            menuLabel={Translator.translate("webdav.preset")}
            selectedOption={undefined}
            rgOptions={PROVIDERS.map((p) => ({ label: p.label, data: p.url }))}
            onChange={(e) => { if (typeof e.data === "string") setUrl(e.data); }}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <TextField
            label={Translator.translate("nutstore.account")}
            value={user}
            placeholder="username"
            onChange={(e) => setUser(e.target.value)}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <TextField
            label={Translator.translate("nutstore.password")}
            value={password}
            bIsPassword
            onChange={(e) => setPassword(e.target.value)}
          />
        </PanelSectionRow>
        <p style={{ whiteSpace: "pre-wrap", marginTop: 12, color: "#a0a0a0", fontSize: 13 }}>
          {Translator.translate("nutstore.hint")}
        </p>
        <PanelSectionRow>
          <ButtonItem
            onClick={handleSave}
            icon={<BsCloudFill />}
            disabled={loading}
          >
            {loading ? Translator.translate("nutstore.configuring") : Translator.translate("nutstore.save")}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    </Container>
  );
}
