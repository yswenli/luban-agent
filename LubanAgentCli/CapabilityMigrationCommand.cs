/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent
*文件名：CapabilityMigrationCommand
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产迁移命令行入口
*
*****************************************************************************/

namespace LubanAgent;

/// <summary>
/// 一次性迁移命令：把旧的文件型能力条目迁入数据表。
/// 默认只演练，必须显式加 --apply 才删除源文件。
/// </summary>
public static class CapabilityMigrationCommand
{
    /// <summary>
    /// 执行迁移命令。
    /// </summary>
    /// <param name="args">命令行参数。</param>
    public static async Task<int> RunAsync(string[] args)
    {
        var apply = args.Any(x => x is "--apply");
        var root = GetOption(args, "--root") ?? GlobalLubanAgentPath.Root;

        Console.WriteLine($"能力资产迁移：根目录 {root}；模式 {(apply ? "实际执行" : "演练")}");

        if (!Directory.Exists(root))
        {
            Console.Error.WriteLine($"根目录不存在：{root}");
            return 2;
        }

        DatabaseInitializer.Initialize();

        var migrator = new CapabilityMigrator(new CapabilityStore());
        try
        {
            var result = await migrator.RunAsync(new CapabilityMigrationOptions
            {
                GlobalConfigRoot = root,
                DeleteSource = apply
            }).ConfigureAwait(false);

            Console.WriteLine(result.ToReport());
            if (!apply)
            {
                Console.WriteLine("演练结束，未删除任何文件。确认无误后加 --apply 实际执行。");
            }

            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"迁移失败：{ex.Message}");
            Console.Error.WriteLine("未删除任何文件，可从归档包回滚。");
            return 1;
        }
    }

    private static string? GetOption(string[] args, string name)
    {
        var index = Array.IndexOf(args, name);
        return index >= 0 && index + 1 < args.Length ? args[index + 1] : null;
    }
}