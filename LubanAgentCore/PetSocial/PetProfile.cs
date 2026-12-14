/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.PetSocial
*文件名：PetProfile
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠种类与品种的规范化与白名单校验（纯逻辑，不依赖 ORM）
*
*****************************************************************************/

namespace LubanAgentCore.PetSocial;

/// <summary>
/// 桌宠种类与品种的规范化与校验。
/// </summary>
/// <remarks>
/// 品种是「种类内的枚举」：猫和狗各有自己的品种集合，跨种类的组合一律拒绝。
/// 猫空值按「沿用已有档案 → 默认值」的顺序回退；狗已改为博美基础体型 + 花色，
/// 旧狗品种 ID、空值和非法值均兼容归一化到 <see cref="DefaultDogBreed"/>。
/// </remarks>
public static class PetProfile
{
    /// <summary>猫。</summary>
    public const string Cat = "cat";

    /// <summary>狗。</summary>
    public const string Dog = "dog";

    /// <summary>猫的默认品种。</summary>
    public const string DefaultCatBreed = "tabby";

    /// <summary>狗的默认花色；所有狗均使用博美基础体型。</summary>
    public const string DefaultDogBreed = "cream";

    private static readonly HashSet<string> CatBreeds = new(StringComparer.Ordinal)
    {
        "black", "white", "tabby", "golden", "calico",
    };

    private static readonly HashSet<string> DogBreeds = new(StringComparer.Ordinal)
    {
        "cream", "white", "black", "black_white", "cream_white", "brown_white", "calico", "silver",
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

        if (normalizedSpecies == Dog)
        {
            // 狗已从多品种体型改为博美基础体型 + 花色。旧狗品种 ID、空值和非法值
            // 都统一回退 cream；猫物种仍严格校验，避免 cat + dogBreed 跨物种组合。
            var inputDogBreed = Slug(breed);
            if (inputDogBreed.Length > 0)
            {
                normalizedBreed = DogBreeds.Contains(inputDogBreed) ? inputDogBreed : DefaultDogBreed;
                return true;
            }

            var storedDogBreed = Slug(existingBreed);
            normalizedBreed = DogBreeds.Contains(storedDogBreed) ? storedDogBreed : DefaultDogBreed;
            return true;
        }

        normalizedBreed = Slug(breed) is { Length: > 0 } inputCatBreed
            ? inputCatBreed
            : Slug(existingBreed) is { Length: > 0 } storedCatBreed && CatBreeds.Contains(storedCatBreed)
                ? storedCatBreed
                : DefaultCatBreed;

        return CatBreeds.Contains(normalizedBreed);
    }

    private static string Slug(string? value)
        => (value ?? "").Trim().ToLowerInvariant();
}