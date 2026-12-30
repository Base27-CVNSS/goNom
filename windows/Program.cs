using System.Diagnostics;
using System.Reflection;
using System.IO.Compression;
using System.Security.Cryptography;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Program {
  static readonly string Home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Base27", "goNom");
  static string Unpack() {
    using var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Offline.zip")!;
    string version = Convert.ToHexString(SHA256.HashData(stream)).Substring(0,16);
    var path = Path.Combine(Home,version);
    if(!Directory.Exists(path)){
      string tmp=Path.Combine(Home,Guid.NewGuid().ToString());
      stream.Position=0;
      ZipFile.ExtractToDirectory(stream,tmp);
      try { Directory.Move(tmp,path); }
      catch(IOException) when(Directory.Exists(path)){Directory.Delete(tmp,true);}
    }
    return Path.Combine(path,"index.html");
  }
  [STAThread]
  static int Main(string[] args) {
    ApplicationConfiguration.Initialize();
    var index=Unpack();
    if(args.Contains("--check"))return File.Exists(index)&&File.Exists(Path.Combine(Path.GetDirectoryName(index)!,"web","words.js"))?0:1;
    var form=new Form{Text="goNôm · Bộ gõ Hán Nôm",Width=1280,Height=900,MinimumSize=new Size(430,500),StartPosition=FormStartPosition.CenterScreen};
    var web=new WebView2{Dock=DockStyle.Fill};
    form.Controls.Add(web);
    form.Shown+=async (_,_)=>{
      try {
        var env=await CoreWebView2Environment.CreateAsync(null, Path.Combine(Home,"Profile"));
        await web.EnsureCoreWebView2Async(env);
        var core=web.CoreWebView2;
        core.Settings.AreHostObjectsAllowed=false;
        core.Settings.IsWebMessageEnabled=false;
        core.NewWindowRequested+=(_,e)=>{
          e.Handled=true;
          if(Uri.TryCreate(e.Uri,UriKind.Absolute,out var uri)&&uri.Scheme=="https")
            Process.Start(new ProcessStartInfo(uri.AbsoluteUri){UseShellExecute=true});
        };
        core.NavigationStarting+=(_,e)=>{
          if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out var uri)||!uri.IsFile||!String.Equals(uri.LocalPath,index,StringComparison.OrdinalIgnoreCase))e.Cancel=true;
        };
        web.Source=new Uri(index);
      } catch(Exception) {
        if(MessageBox.Show("Không mở được WebView2. Mở bản ngoại tuyến bằng trình duyệt mặc định?","goNôm",MessageBoxButtons.YesNo)==DialogResult.Yes)
          Process.Start(new ProcessStartInfo(index){UseShellExecute=true});
        form.Close();
      }
    };
    Application.Run(form);
    return 0;
  }
}
