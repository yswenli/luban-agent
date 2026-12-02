/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.PetSocial
*文件名： PetProfile
*描述：桌宠种类与品种的规范化与白名单校验（纯逻辑，不依赖 ORM）
*
*****************************************************************************/

namespace LubanAgentCore.PetSocial;

/// <summary>
/// 桌宠种类与品种的规范化与校验。
/// </summary>
/// <remarks>
/// 品种是「种类内的枚举」：猫和狗各有自己的品种集合，跨种类的组合一律拒绝。
/// 空值按「沿用已有档案 → 默认值」的顺序回退，兼容只传名字的旧调用方。
/// </remarks>
public static class PetProfile
{
    /// <summary>猫。</summary>
    public const string Cat = "cat";

    /// <summary>狗。</summary>
    public const string Dog = "dog";

    /// <summary>猫的默认品种。</summary>
    public const string DefaultCatBreed = "tabby";

    /// <summary>狗的默认品种。</summary>
    public const string DefaultDogBreed = "pomeranian";

    private static readonly HashSet<string> CatBreeds = new(StringComparer.Ordinal)
    {
        "black", "white", "tabby", "golden", "calico",
    };

    private static readonly HashSet<string> DogBreeds = new(StringComparer.Ordinal)
    {
        "pomeranian", "husky", "golden", "german", "tugou",
    };

    /// <summary>
    /// 把入参规范化成落库用的种类/品种。
    /// </summary>
    /// <param name="species">种类；空表示沿用已有值或默认值。</param>
    /// <param name="breed">品种；空表示沿用已有值或默认值。</param>
    /// <param name="existingSpecies">档案里已有的种类。</param>
    /// <param name="existingBreed">档案里已有的品种。</param>
    /// <param name="normalizedSpecies">规范化后的种类。</param>
    /// <param name="normalizedBreed">规范化后的品种。</param>
    /// <returns>种类合法且品种属于该种类时返回 <c>true</c>。</returns>
    public static bool TryResolve(
        string? species,
        string? breed,
        string? existingSpecies,
        string? existingBreed,
        out string normalizedSpecies,
        out string normalizedBreed)
    {
        normalizedSpecies = Slug(species) is { Length: > 0 } inputSpecies
            ? inputSpecies
            : Slug(existingSpecies) is { Length: > 0 } storedSpecies
                ? storedSpecies
                : Cat;

        if (normalizedSpecies != Cat && normalizedSpecies != Dog)
        {
            normalizedBreed = "";
            return false;
        }

        var breeds = normalizedSpecies == Cat ? CatBreeds : DogBreeds;
        normalizedBreed = Slug(breed) is { Length: > 0 } inputBreed
            ? inputBreed
            : Slug(existingBreed) is { Length: > 0 } storedBreed && breeds.Contains(storedBreed)
                ? storedBreed
                : normalizedSpecies == Cat ? DefaultCatBreed : DefaultDogBreed;

        return breeds.Contains(normalizedBreed);
    }

    private static string Slug(string? value)
        => (value ?? "").Trim().ToLowerInvariant();
}